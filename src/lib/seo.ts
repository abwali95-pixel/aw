import "server-only";
import type { Metadata } from "next";
import { cache } from "react";
import { db, readOr } from "@/lib/db";
import { getSettings } from "@/lib/content";
import { ROUTE_SEO } from "@/lib/content/seed-data";
import { localeHref, locales, type Locale } from "@/lib/i18n";
import type { SeoConfig } from "@/generated/prisma/client";

export { validateJsonLd } from "@/lib/seo-audit";

/** Public routes the SEO center manages. Locale-less paths. */
export const MANAGED_ROUTES = ["/", "/about", "/services", "/assessment", "/hub", "/blog", "/contact"] as const;

const FALLBACK_ROUTE_SEO: SeoConfig[] = ROUTE_SEO.map((r, i) => ({
  id: `seo-${i}`, routePath: r.routePath ?? null, blogPostId: null,
  metaTitleAr: r.metaTitleAr ?? null, metaTitleEn: r.metaTitleEn ?? null, metaDescAr: r.metaDescAr ?? null, metaDescEn: r.metaDescEn ?? null,
  focusKeywordAr: r.focusKeywordAr ?? null, focusKeywordEn: r.focusKeywordEn ?? null, ogImage: null, canonicalUrl: null,
  noIndex: false, noFollow: false, sitemapPriority: r.sitemapPriority ?? 0.7, changeFreq: r.changeFreq ?? "monthly",
  jsonLdSchema: null, updatedAt: new Date("2026-12-01T00:00:00Z"),
}));

export const getRouteSeo = cache(async (): Promise<SeoConfig[]> =>
  readOr(() => db.seoConfig.findMany({ where: { routePath: { not: null } } }), FALLBACK_ROUTE_SEO),
);

export function absoluteUrl(siteUrl: string, path: string): string {
  return new URL(path, siteUrl.endsWith("/") ? siteUrl : `${siteUrl}/`).toString().replace(/\/$/, "") || siteUrl;
}

type PageMetaInput = {
  locale: Locale;
  path: string; // locale-less, e.g. "/blog/full-pipeline"
  seo?: SeoConfig | null;
  title?: string;
  description?: string;
  image?: string | null;
  type?: "website" | "article";
  publishedTime?: string;
};

/** Builds Next.js metadata with hreflang alternates, canonical, robots, Open Graph and Twitter cards. */
export async function buildMetadata(input: PageMetaInput): Promise<Metadata> {
  const settings = await getSettings();
  const routeSeo = input.seo ?? (await getRouteSeo()).find((s) => s.routePath === input.path) ?? null;
  const ar = input.locale === "ar";
  const title = (ar ? routeSeo?.metaTitleAr : routeSeo?.metaTitleEn) || input.title || (ar ? settings.brandNameAr : settings.brandNameEn);
  const description = (ar ? routeSeo?.metaDescAr : routeSeo?.metaDescEn) || input.description || (ar ? settings.defaultDescAr : settings.defaultDescEn) || undefined;
  const image = routeSeo?.ogImage || input.image || settings.defaultOgImage || "/og-default.png";
  const url = absoluteUrl(settings.siteUrl, localeHref(input.locale, input.path));
  const languages = Object.fromEntries(locales.map((l) => [l, absoluteUrl(settings.siteUrl, localeHref(l, input.path))]));

  return {
    title: { absolute: title.includes("|") ? title : (ar ? settings.titleTemplateAr : settings.titleTemplateEn).replace("%s", title) },
    description,
    alternates: {
      canonical: routeSeo?.canonicalUrl || url,
      languages: { ...languages, "x-default": languages.ar },
    },
    robots: { index: !routeSeo?.noIndex, follow: !routeSeo?.noFollow },
    openGraph: {
      type: input.type ?? "website",
      url,
      title,
      description,
      siteName: ar ? settings.brandNameAr : settings.brandNameEn,
      locale: ar ? "ar_SY" : "en_US",
      alternateLocale: ar ? ["en_US"] : ["ar_SY"],
      images: [{ url: image, width: 1200, height: 630 }],
      ...(input.publishedTime ? { publishedTime: input.publishedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
      ...(settings.twitterHandle ? { site: settings.twitterHandle, creator: settings.twitterHandle } : {}),
    },
  };
}

/** Serialises JSON-LD safely for a <script> tag. */
export function jsonLdString(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

