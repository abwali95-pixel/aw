import "server-only";
import { db } from "@/lib/db";
import { Prisma } from "@/generated/prisma/client";

export type Range = { from: Date; to: Date };

export function resolveRange(preset: string | undefined, fromParam?: string, toParam?: string): Range & { preset: string } {
  const to = new Date();
  if (preset === "custom" && fromParam && toParam) {
    const from = new Date(`${fromParam}T00:00:00`);
    const end = new Date(`${toParam}T23:59:59`);
    if (!Number.isNaN(from.getTime()) && !Number.isNaN(end.getTime()) && from <= end) return { from, to: end, preset: "custom" };
  }
  const days = preset === "1d" ? 1 : preset === "7d" ? 7 : preset === "90d" ? 90 : preset === "365d" ? 365 : preset === "all" ? 3650 : 30;
  return { from: new Date(to.getTime() - days * 86400000), to, preset: preset && ["1d", "7d", "90d", "365d", "all"].includes(preset) ? preset : "30d" };
}

const n = (v: unknown): number => (typeof v === "bigint" ? Number(v) : typeof v === "number" ? v : Number(v ?? 0));

const DIMENSIONS = {
  path: Prisma.raw(`"path"`),
  referrerHost: Prisma.raw(`COALESCE("referrerHost", 'Direct')`),
  deviceType: Prisma.raw(`"deviceType"`),
  browser: Prisma.raw(`COALESCE("browser", 'Other')`),
  os: Prisma.raw(`COALESCE("os", 'Other')`),
  country: Prisma.raw(`COALESCE("country", 'Unknown')`),
  locale: Prisma.raw(`"locale"`),
  campaign: Prisma.raw(`COALESCE("utmSource", '-') || ' / ' || COALESCE("utmMedium", '-') || ' / ' || COALESCE("utmCampaign", '-')`),
} as const;

export type Dimension = keyof typeof DIMENSIONS;
export type Row = { key: string; views: number; visitors: number };

async function byDimension(dim: Dimension, r: Range, limit = 10, extra: Prisma.Sql = Prisma.empty): Promise<Row[]> {
  const rows = await db.$queryRaw<{ key: string; views: bigint; visitors: bigint }[]>`
    SELECT ${DIMENSIONS[dim]} AS key, COUNT(*) AS views, COUNT(DISTINCT "sessionHash") AS visitors
    FROM "AnalyticsEvent"
    WHERE "eventType" = 'PAGE_VIEW' AND "createdAt" BETWEEN ${r.from} AND ${r.to} ${extra}
    GROUP BY 1 ORDER BY visitors DESC, views DESC LIMIT ${limit}`;
  return rows.map((x) => ({ key: x.key, views: n(x.views), visitors: n(x.visitors) }));
}

async function kpis(r: Range) {
  const [base] = await db.$queryRaw<Record<string, bigint | number | null>[]>`
    SELECT
      COUNT(*) FILTER (WHERE "eventType" = 'PAGE_VIEW') AS views,
      COUNT(DISTINCT "sessionHash") FILTER (WHERE "eventType" = 'PAGE_VIEW') AS visitors,
      COUNT(*) FILTER (WHERE "eventType" = 'CV_DOWNLOAD') AS cv,
      COUNT(*) FILTER (WHERE "eventType" = 'TEMPLATE_DOWNLOAD') AS templates,
      COUNT(*) FILTER (WHERE "eventType" = 'ASSESSMENT_START') AS starts,
      COUNT(*) FILTER (WHERE "eventType" = 'ASSESSMENT_COMPLETE') AS completes,
      COUNT(*) FILTER (WHERE "eventType" = 'INVOICE_REQUEST') AS invoices,
      COUNT(*) FILTER (WHERE "eventType" = 'CONTACT_SUBMIT') AS contacts,
      COUNT(*) FILTER (WHERE "eventType" = 'OUTBOUND_CLICK') AS outbound,
      AVG("durationMs") FILTER (WHERE "eventType" = 'PAGE_LEAVE') AS "avgMs"
    FROM "AnalyticsEvent" WHERE "createdAt" BETWEEN ${r.from} AND ${r.to}`;
  const [bounce] = await db.$queryRaw<{ single: bigint; total: bigint }[]>`
    SELECT COUNT(*) FILTER (WHERE c = 1) AS single, COUNT(*) AS total FROM (
      SELECT "sessionHash", COUNT(*) AS c FROM "AnalyticsEvent"
      WHERE "eventType" = 'PAGE_VIEW' AND "createdAt" BETWEEN ${r.from} AND ${r.to} GROUP BY 1) s`;
  const views = n(base?.views), visitors = n(base?.visitors), starts = n(base?.starts), completes = n(base?.completes);
  return {
    views, visitors,
    viewsPerVisitor: visitors ? views / visitors : 0,
    bounceRate: n(bounce?.total) ? n(bounce?.single) / n(bounce?.total) : 0,
    avgSeconds: base?.avgMs ? n(base.avgMs) / 1000 : 0,
    cv: n(base?.cv), templates: n(base?.templates), starts, completes,
    completionRate: starts ? completes / starts : 0,
    invoices: n(base?.invoices), contacts: n(base?.contacts), outbound: n(base?.outbound),
  };
}

export type Kpis = Awaited<ReturnType<typeof kpis>>;

export async function getReport(r: Range) {
  const span = r.to.getTime() - r.from.getTime();
  const prev: Range = { from: new Date(r.from.getTime() - span), to: r.from };
  const bucket = span > 120 * 86400000 ? Prisma.raw(`'week'`) : span <= 2 * 86400000 ? Prisma.raw(`'hour'`) : Prisma.raw(`'day'`);

  const [current, previous, series, pages, referrers, campaigns, devices, browsers, systems, countries, langs, entries, outbound, heat, realtime] = await Promise.all([
    kpis(r),
    kpis(prev),
    db.$queryRaw<{ t: Date; views: bigint; visitors: bigint }[]>`
      SELECT date_trunc(${bucket}, "createdAt") AS t, COUNT(*) AS views, COUNT(DISTINCT "sessionHash") AS visitors
      FROM "AnalyticsEvent" WHERE "eventType" = 'PAGE_VIEW' AND "createdAt" BETWEEN ${r.from} AND ${r.to}
      GROUP BY 1 ORDER BY 1`,
    db.$queryRaw<{ key: string; views: bigint; visitors: bigint; avg: number | null }[]>`
      SELECT v."path" AS key, COUNT(*) AS views, COUNT(DISTINCT v."sessionHash") AS visitors,
        (SELECT AVG(l."durationMs") FROM "AnalyticsEvent" l WHERE l."eventType" = 'PAGE_LEAVE' AND l."path" = v."path" AND l."createdAt" BETWEEN ${r.from} AND ${r.to}) AS avg
      FROM "AnalyticsEvent" v WHERE v."eventType" = 'PAGE_VIEW' AND v."createdAt" BETWEEN ${r.from} AND ${r.to}
      GROUP BY 1 ORDER BY views DESC LIMIT 15`,
    byDimension("referrerHost", r),
    byDimension("campaign", r, 10, Prisma.sql`AND ("utmSource" IS NOT NULL OR "utmCampaign" IS NOT NULL)`),
    byDimension("deviceType", r),
    byDimension("browser", r, 6),
    byDimension("os", r, 6),
    byDimension("country", r, 10),
    byDimension("locale", r, 2),
    db.$queryRaw<{ key: string; visitors: bigint }[]>`
      SELECT "path" AS key, COUNT(*) AS visitors FROM (
        SELECT DISTINCT ON ("sessionHash") "sessionHash", "path" FROM "AnalyticsEvent"
        WHERE "eventType" = 'PAGE_VIEW' AND "createdAt" BETWEEN ${r.from} AND ${r.to}
        ORDER BY "sessionHash", "createdAt") e GROUP BY 1 ORDER BY 2 DESC LIMIT 8`,
    db.$queryRaw<{ key: string; clicks: bigint }[]>`
      SELECT COALESCE("label", '?') AS key, COUNT(*) AS clicks FROM "AnalyticsEvent"
      WHERE "eventType" = 'OUTBOUND_CLICK' AND "createdAt" BETWEEN ${r.from} AND ${r.to}
      GROUP BY 1 ORDER BY 2 DESC LIMIT 8`,
    db.$queryRaw<{ dow: number; hour: number; views: bigint }[]>`
      SELECT EXTRACT(DOW FROM "createdAt")::int AS dow, EXTRACT(HOUR FROM "createdAt")::int AS hour, COUNT(*) AS views
      FROM "AnalyticsEvent" WHERE "eventType" = 'PAGE_VIEW' AND "createdAt" BETWEEN ${r.from} AND ${r.to}
      GROUP BY 1, 2`,
    db.$queryRaw<{ visitors: bigint; path: string | null }[]>`
      SELECT COUNT(DISTINCT "sessionHash") AS visitors,
        (SELECT "path" FROM "AnalyticsEvent" WHERE "eventType" = 'PAGE_VIEW' AND "createdAt" > now() - interval '30 minutes'
         GROUP BY 1 ORDER BY COUNT(*) DESC LIMIT 1) AS path
      FROM "AnalyticsEvent" WHERE "createdAt" > now() - interval '30 minutes'`,
  ]);

  const funnelViews = await db.$queryRaw<{ assess: bigint; contact: bigint }[]>`
    SELECT COUNT(DISTINCT "sessionHash") FILTER (WHERE "path" ~ '^/(ar|en)/assessment') AS assess,
           COUNT(DISTINCT "sessionHash") FILTER (WHERE "path" ~ '^/(ar|en)/contact') AS contact
    FROM "AnalyticsEvent" WHERE "eventType" = 'PAGE_VIEW' AND "createdAt" BETWEEN ${r.from} AND ${r.to}`;

  return {
    current, previous,
    bucket: span > 120 * 86400000 ? "week" : span <= 2 * 86400000 ? "hour" : "day",
    series: series.map((s) => ({ t: s.t.toISOString(), views: n(s.views), visitors: n(s.visitors) })),
    pages: pages.map((p) => ({ key: p.key, views: n(p.views), visitors: n(p.visitors), avgSeconds: p.avg ? n(p.avg) / 1000 : 0 })),
    referrers, campaigns, devices, browsers, systems, countries, langs,
    entries: entries.map((e) => ({ key: e.key, visitors: n(e.visitors) })),
    outbound: outbound.map((o) => ({ key: o.key, clicks: n(o.clicks) })),
    heat: heat.map((h) => ({ dow: h.dow, hour: h.hour, views: n(h.views) })),
    realtime: { visitors: n(realtime[0]?.visitors), topPath: realtime[0]?.path ?? null },
    funnels: {
      assessment: [
        { label: "Viewed assessment pages", value: n(funnelViews[0]?.assess) },
        { label: "Started", value: current.starts },
        { label: "Completed", value: current.completes },
      ],
      contact: [
        { label: "Viewed contact page", value: n(funnelViews[0]?.contact) },
        { label: "Sent an enquiry", value: current.contacts },
      ],
    },
  };
}

export type Report = Awaited<ReturnType<typeof getReport>>;
