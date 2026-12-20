import "server-only";
import { cache } from "react";
import { db, readOr } from "@/lib/db";
import type { Locale } from "@/lib/i18n";
import type {
  BlogPost, CaseStudy, ContentBlock, Credential, DataHubItem, InquiryCategory, NavItem,
  SiteMetric, SiteSettings, SocialLink, ServiceTier, TimelineEntry,
} from "@/generated/prisma/client";
import { COPY_DEFAULTS } from "./copy-defaults";
import * as seed from "./seed-data";

/* ── Fallbacks: the same seed data, shaped as rows, used when there is no database ── */

const EPOCH = new Date("2026-12-01T00:00:00Z");

const FALLBACK_SETTINGS: SiteSettings = {
  id: "site", brandNameAr: seed.SETTINGS.brandNameAr, brandNameEn: seed.SETTINGS.brandNameEn,
  roleAr: seed.SETTINGS.roleAr, roleEn: seed.SETTINGS.roleEn, logoText: "AW", photoUrl: null, activeCvUrl: null,
  cvDownloadCount: 0, contactEmail: seed.SETTINGS.contactEmail ?? null, primaryColor: "#c8364a", defaultTheme: "system",
  availabilityAr: seed.SETTINGS.availabilityAr ?? null, availabilityEn: seed.SETTINGS.availabilityEn ?? null,
  ga4MeasurementId: null, firstPartyAnalytics: true, siteUrl: "https://abdulrahmanwali.com",
  titleTemplateAr: "%s | عبدالرحمن ولي", titleTemplateEn: "%s | Abdulrahman Wali",
  defaultDescAr: seed.SETTINGS.defaultDescAr ?? null, defaultDescEn: seed.SETTINGS.defaultDescEn ?? null,
  defaultOgImage: null, twitterHandle: null, googleVerification: null, bingVerification: null, yandexVerification: null,
  robotsTxt: seed.SETTINGS.robotsTxt ?? null, blockAiCrawlers: false, globalJsonLd: seed.GLOBAL_JSON_LD,
  updatedAt: EPOCH,
};

function rows<T>(items: object[], base: (i: number) => Record<string, unknown>): T[] {
  return items.map((item, i) => ({ ...base(i), ...item }) as T);
}

/* ── Loaders ── */

export const getSettings = cache(async (): Promise<SiteSettings> =>
  readOr(async () => (await db.siteSettings.findUnique({ where: { id: "site" } })) ?? FALLBACK_SETTINGS, FALLBACK_SETTINGS),
);

export type Translate = (key: string, vars?: Record<string, string | number>) => string;

export const getCopyMap = cache(async (): Promise<Map<string, { ar: string; en: string }>> => {
  const map = new Map(COPY_DEFAULTS.map(([key, ar, en]) => [key, { ar, en }]));
  const overrides = await readOr(() => db.copyEntry.findMany(), []);
  for (const row of overrides) map.set(row.key, { ar: row.ar, en: row.en });
  return map;
});

export async function getT(locale: Locale): Promise<Translate> {
  const map = await getCopyMap();
  return (key, vars) => {
    const entry = map.get(key);
    let text = entry ? entry[locale] || entry[locale === "ar" ? "en" : "ar"] : key;
    if (vars) for (const [k, v] of Object.entries(vars)) text = text.replaceAll(`{${k}}`, String(v));
    return text;
  };
}

export const getNav = cache(async (location: "header" | "footer"): Promise<NavItem[]> =>
  readOr(
    () => db.navItem.findMany({ where: { location, visible: true }, orderBy: { sortOrder: "asc" } }),
    rows<NavItem>(seed.NAV.filter((n) => n.location === location), (i) => ({ id: `nav-${location}-${i}`, visible: true, sortOrder: i })),
  ),
);

export const getSocials = cache(async (): Promise<SocialLink[]> =>
  readOr(
    () => db.socialLink.findMany({ orderBy: { sortOrder: "asc" } }),
    rows<SocialLink>(seed.SOCIALS, (i) => ({ id: `social-${i}`, showInOrbit: true, showInFooter: true, sortOrder: i })),
  ),
);

export const getInquiryCategories = cache(async (): Promise<InquiryCategory[]> =>
  readOr(
    () => db.inquiryCategory.findMany({ orderBy: { sortOrder: "asc" } }),
    rows<InquiryCategory>(seed.INQUIRY_CATEGORIES, (i) => ({ id: `cat-${i}`, icon: "message", showInOrbit: true, sortOrder: i })),
  ),
);

export const getMetrics = cache(async (): Promise<SiteMetric[]> =>
  readOr(
    () => db.siteMetric.findMany({ where: { visible: true }, orderBy: { sortOrder: "asc" } }),
    rows<SiteMetric>(seed.METRICS, (i) => ({ id: `metric-${i}`, visible: true, detailAr: null, detailEn: null })),
  ),
);

export const getTimeline = cache(async (): Promise<TimelineEntry[]> =>
  readOr(
    () => db.timelineEntry.findMany({ where: { visible: true }, orderBy: { sortOrder: "asc" } }),
    rows<TimelineEntry>(seed.TIMELINE, (i) => ({ id: `tl-${i}`, visible: true, placeAr: null, placeEn: null })),
  ),
);

export const getCredentials = cache(async (): Promise<Credential[]> =>
  readOr(
    () => db.credential.findMany({ orderBy: { sortOrder: "asc" } }),
    rows<Credential>(seed.CREDENTIALS, (i) => ({ id: `cred-${i}` })),
  ),
);

export const getBlocks = cache(async (group: string): Promise<ContentBlock[]> =>
  readOr(
    () => db.contentBlock.findMany({ where: { group, visible: true }, orderBy: { sortOrder: "asc" } }),
    rows<ContentBlock>(seed.CONTENT_BLOCKS.filter((b) => b.group === group), (i) => ({ id: `${group}-${i}`, visible: true, icon: null, bodyAr: null, bodyEn: null, href: null })),
  ),
);

export const getCaseStudies = cache(async (): Promise<CaseStudy[]> =>
  readOr(
    () => db.caseStudy.findMany({ where: { featured: true }, orderBy: { sortOrder: "asc" } }),
    rows<CaseStudy>(seed.CASE_STUDIES, (i) => ({ id: `case-${i}`, featured: true, sortOrder: i })),
  ),
);

export const getTiers = cache(async (): Promise<ServiceTier[]> =>
  readOr(
    () => db.serviceTier.findMany({ where: { track: "A" }, orderBy: { sortOrder: "asc" } }),
    rows<ServiceTier>(seed.TIERS, (i) => ({ id: `tier-${i}`, formatAr: null, formatEn: null })),
  ),
);

export const getHubItems = cache(async (): Promise<DataHubItem[]> =>
  readOr(
    () => db.dataHubItem.findMany({ where: { isPublished: true, deletedAt: null }, orderBy: { sortOrder: "asc" } }),
    rows<DataHubItem>(seed.HUB_ITEMS, (i) => ({ id: `hub-${i}`, price: null, fileUrl: null, externalUrl: null, downloadCount: 0, isPublished: true, deletedAt: null, createdAt: EPOCH })),
  ),
);

const FALLBACK_POSTS = rows<BlogPost>(seed.POSTS, (i) => ({
  id: `post-${i}`, coverImage: null, coverAltAr: null, coverAltEn: null, createdAt: EPOCH, updatedAt: EPOCH, deletedAt: null,
}));

export const getPublishedPosts = cache(async (): Promise<BlogPost[]> =>
  readOr(
    () => db.blogPost.findMany({
      where: { published: true, deletedAt: null, publishedAt: { lte: new Date() } },
      orderBy: { publishedAt: "desc" },
    }),
    FALLBACK_POSTS,
  ),
);

export const getPost = cache(async (slug: string): Promise<BlogPost | null> =>
  readOr(
    () => db.blogPost.findFirst({ where: { slug, published: true, deletedAt: null, publishedAt: { lte: new Date() } } }),
    FALLBACK_POSTS.find((p) => p.slug === slug) ?? null,
  ),
);

const FALLBACK_ASSESSMENT = {
  id: "assessment-0",
  slug: String(seed.ASSESSMENT.slug),
  titleAr: seed.ASSESSMENT.titleAr, titleEn: seed.ASSESSMENT.titleEn,
  descriptionAr: seed.ASSESSMENT.descriptionAr, descriptionEn: seed.ASSESSMENT.descriptionEn,
  isActive: true, tierThresholds: seed.PLACEMENT_THRESHOLDS,
  createdAt: EPOCH, updatedAt: EPOCH, deletedAt: null,
};

export const getActiveAssessments = cache(async () =>
  readOr(
    () => db.assessment.findMany({ where: { isActive: true, deletedAt: null }, orderBy: { createdAt: "asc" }, include: { _count: { select: { questions: true } } } }),
    [{ ...FALLBACK_ASSESSMENT, _count: { questions: 12 } }],
  ),
);

export const getAssessment = cache(async (slug: string) =>
  readOr(
    () => db.assessment.findFirst({
      where: { slug, isActive: true, deletedAt: null },
      include: { questions: { orderBy: { sortOrder: "asc" }, include: { options: { orderBy: { sortOrder: "asc" } } } } },
    }),
    null,
  ),
);
