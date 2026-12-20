import "server-only";
import { createHash } from "node:crypto";
import { db } from "@/lib/db";
import type { AnalyticsEventType } from "@/generated/prisma/client";

const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|discord|headless|lighthouse|pingdom|uptime|curl|wget|python|axios|node-fetch/i;

export function isBot(ua: string): boolean {
  return !ua || BOT.test(ua);
}

export function parseUserAgent(ua: string): { deviceType: string; browser: string; os: string } {
  const deviceType = /ipad|tablet|(android(?!.*mobile))/i.test(ua) ? "tablet" : /mobi|iphone|android/i.test(ua) ? "mobile" : "desktop";
  const browser = /edg\//i.test(ua) ? "Edge" : /opr\/|opera/i.test(ua) ? "Opera" : /samsungbrowser/i.test(ua) ? "Samsung" : /chrome|crios/i.test(ua) ? "Chrome" : /firefox|fxios/i.test(ua) ? "Firefox" : /safari/i.test(ua) ? "Safari" : "Other";
  const os = /windows/i.test(ua) ? "Windows" : /iphone|ipad|ios/i.test(ua) ? "iOS" : /android/i.test(ua) ? "Android" : /mac os/i.test(ua) ? "macOS" : /linux/i.test(ua) ? "Linux" : "Other";
  return { deviceType, browser, os };
}

/** Daily-rotating, cookie-free visitor id. The raw IP is never stored. */
export function sessionHash(ip: string, ua: string, day = new Date().toISOString().slice(0, 10)): string {
  return createHash("sha256").update(`${day}|${process.env.AUTH_SECRET ?? "aw"}|${ip}|${ua}`).digest("hex").slice(0, 32);
}

export type TrackInput = {
  type: AnalyticsEventType;
  path: string;
  locale: string;
  referrer?: string | null;
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
  durationMs?: number | null;
  label?: string | null;
};

/** Records one event. Silently skips bots and never throws (analytics must not break the site). */
export async function recordEvent(input: TrackInput, headers: Headers): Promise<void> {
  if (!process.env.DATABASE_URL) return;
  const ua = headers.get("user-agent") ?? "";
  if (isBot(ua)) return;
  try {
    const settings = await db.siteSettings.findUnique({ where: { id: "site" }, select: { firstPartyAnalytics: true, siteUrl: true } });
    if (settings && !settings.firstPartyAnalytics) return;
    const ip = (headers.get("x-forwarded-for") ?? "").split(",")[0]?.trim() || headers.get("x-real-ip") || "0.0.0.0";
    const { deviceType, browser, os } = parseUserAgent(ua);
    let referrerHost: string | null = null;
    if (input.referrer) {
      try {
        const host = new URL(input.referrer).hostname.replace(/^www\./, "");
        const own = settings ? new URL(settings.siteUrl).hostname.replace(/^www\./, "") : "";
        referrerHost = host && host !== own ? host : null;
      } catch { referrerHost = null; }
    }
    await db.analyticsEvent.create({
      data: {
        eventType: input.type,
        path: input.path.slice(0, 300),
        locale: input.locale === "en" ? "en" : "ar",
        referrer: referrerHost ? input.referrer?.slice(0, 500) : null,
        referrerHost,
        utmSource: input.utmSource?.slice(0, 100) || null,
        utmMedium: input.utmMedium?.slice(0, 100) || null,
        utmCampaign: input.utmCampaign?.slice(0, 100) || null,
        deviceType, browser, os,
        country: headers.get("x-vercel-ip-country") ?? headers.get("cf-ipcountry") ?? null,
        sessionHash: sessionHash(ip, ua),
        durationMs: input.durationMs && input.durationMs > 0 ? Math.min(input.durationMs, 60 * 60 * 1000) : null,
        label: input.label?.slice(0, 200) || null,
      },
    });
  } catch (error) {
    console.error("[analytics] record failed:", error instanceof Error ? error.message : error);
  }
}
