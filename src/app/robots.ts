import type { MetadataRoute } from "next";
import { getSettings } from "@/lib/content";
import { absoluteUrl } from "@/lib/seo";
import { AI_CRAWLERS } from "@/lib/seo-audit";

export const dynamic = "force-dynamic";

/** robots.txt from the SEO center: the editable rules, plus optional blocking of AI training crawlers. */
export default async function robots(): Promise<MetadataRoute.Robots> {
  const s = await getSettings();
  const rules: MetadataRoute.Robots["rules"] = [];
  const text = s.robotsTxt ?? "User-agent: *\nAllow: /\nDisallow: /admin";
  let current: { userAgent: string[]; allow: string[]; disallow: string[]; crawlDelay?: number } | null = null;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/#.*/, "").trim();
    const m = line.match(/^([\w-]+)\s*:\s*(.*)$/);
    if (!m) continue;
    const [, key, value] = m;
    const k = key.toLowerCase();
    if (k === "user-agent") {
      if (!current || current.allow.length || current.disallow.length) { current = { userAgent: [], allow: [], disallow: [] }; rules.push(current); }
      current.userAgent.push(value);
    } else if (current && k === "allow") current.allow.push(value);
    else if (current && k === "disallow") current.disallow.push(value);
    else if (current && k === "crawl-delay" && Number(value)) current.crawlDelay = Number(value);
  }
  if (s.blockAiCrawlers) rules.push({ userAgent: AI_CRAWLERS, disallow: "/" });
  return { rules, sitemap: absoluteUrl(s.siteUrl, "/sitemap.xml"), host: s.siteUrl };
}
