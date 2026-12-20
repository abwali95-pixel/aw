import type { MetadataRoute } from "next";
import { getPublishedPosts, getSettings } from "@/lib/content";
import { db, readOr } from "@/lib/db";
import { absoluteUrl, getRouteSeo, MANAGED_ROUTES } from "@/lib/seo";
import { localeHref, locales } from "@/lib/i18n";

type Freq = NonNullable<MetadataRoute.Sitemap[number]["changeFrequency"]>;
const FREQS: Freq[] = ["always", "hourly", "daily", "weekly", "monthly", "yearly", "never"];
const freq = (v: string): Freq => (FREQS as string[]).includes(v) ? (v as Freq) : "monthly";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [settings, seo, posts] = await Promise.all([getSettings(), getRouteSeo(), getPublishedPosts()]);
  const postSeo = await readOr(() => db.seoConfig.findMany({ where: { blogPostId: { not: null } } }), []);
  const entry = (path: string, opts: { lastModified?: Date; priority: number; changeFrequency: Freq }) =>
    locales.map((l) => ({
      url: absoluteUrl(settings.siteUrl, localeHref(l, path)),
      ...opts,
      alternates: { languages: Object.fromEntries(locales.map((x) => [x, absoluteUrl(settings.siteUrl, localeHref(x, path))])) },
    }));

  const pages = MANAGED_ROUTES.flatMap((path) => {
    const s = seo.find((r) => r.routePath === path);
    if (s?.noIndex) return [];
    return entry(path, { lastModified: s?.updatedAt, priority: s?.sitemapPriority ?? 0.7, changeFrequency: freq(s?.changeFreq ?? "monthly") });
  });
  const articles = posts.flatMap((p) => {
    const s = postSeo.find((x) => x.blogPostId === p.id);
    if (s?.noIndex) return [];
    return entry(`/blog/${p.slug}`, { lastModified: p.updatedAt, priority: s?.sitemapPriority ?? 0.6, changeFrequency: freq(s?.changeFreq ?? "yearly") });
  });
  return [...pages, ...articles];
}
