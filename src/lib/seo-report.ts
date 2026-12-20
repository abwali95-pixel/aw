import "server-only";
import { db } from "@/lib/db";
import { auditSeo, type AuditResult } from "@/lib/seo-audit";
import { MANAGED_ROUTES } from "@/lib/seo";
import type { SeoConfig } from "@/generated/prisma/client";

export type SeoRow = { key: string; label: string; path: string; editHref: string; audit: AuditResult; seo: SeoConfig | null; kind: "page" | "post" };

/** Audits every managed page and article, including duplicate titles and descriptions across the site. */
export async function getSeoReport(): Promise<{ rows: SeoRow[]; average: number }> {
  const [settings, configs, posts] = await Promise.all([
    db.siteSettings.findUniqueOrThrow({ where: { id: "site" } }),
    db.seoConfig.findMany(),
    db.blogPost.findMany({ where: { deletedAt: null }, orderBy: { createdAt: "desc" } }),
  ]);
  const targets = [
    ...MANAGED_ROUTES.map((path) => ({ key: path, label: path === "/" ? "Home" : path.slice(1).replace(/^\w/, (c) => c.toUpperCase()), path, editHref: `/admin/seo/edit?route=${encodeURIComponent(path)}`, seo: configs.find((c) => c.routePath === path) ?? null, kind: "page" as const, post: null })),
    ...posts.map((p) => ({ key: `post:${p.id}`, label: p.titleEn, path: `/blog/${p.slug}`, editHref: `/admin/seo/edit?post=${p.id}`, seo: configs.find((c) => c.blogPostId === p.id) ?? null, kind: "post" as const, post: p })),
  ];
  const titleOf = (t: (typeof targets)[number], L: "Ar" | "En") => (t.seo?.[`metaTitle${L}`] || (t.post ? t.post[`title${L}`] : "")) ?? "";
  const descOf = (t: (typeof targets)[number], L: "Ar" | "En") => (t.seo?.[`metaDesc${L}`] || (t.post ? t.post[`excerpt${L}`] : "")) ?? "";

  const rows = targets.map((t) => {
    const duplicates: string[] = [];
    for (const L of ["Ar", "En"] as const) {
      const title = titleOf(t, L), desc = descOf(t, L);
      const sameTitle = title && targets.filter((o) => o.key !== t.key && titleOf(o, L) === title).map((o) => o.label);
      const sameDesc = desc && targets.filter((o) => o.key !== t.key && descOf(o, L) === desc).map((o) => o.label);
      if (sameTitle && sameTitle.length) duplicates.push(`${L === "Ar" ? "Arabic" : "English"} title is the same as on: ${sameTitle.join(", ")}.`);
      if (sameDesc && sameDesc.length) duplicates.push(`${L === "Ar" ? "Arabic" : "English"} description is the same as on: ${sameDesc.join(", ")}.`);
    }
    const extra = t.post ? [
      ...(!t.post.published ? [{ level: "tip" as const, message: "Article is a draft, so it isn’t in the sitemap yet." }] : []),
      ...(!t.post.coverImage ? [{ level: "tip" as const, message: "Article has no cover image." }] : []),
      ...(t.post.coverImage && (!t.post.coverAltAr || !t.post.coverAltEn) ? [{ level: "warning" as const, message: "Cover image is missing its description (alt text) in one language." }] : []),
      ...(t.post.contentEn.split(/\s+/).length < 300 ? [{ level: "tip" as const, message: "English article is under 300 words; longer articles tend to rank better." }] : []),
    ] : [];
    const audit = auditSeo({
      titleAr: titleOf(t, "Ar"), titleEn: titleOf(t, "En"), descAr: descOf(t, "Ar"), descEn: descOf(t, "En"),
      keywordAr: t.seo?.focusKeywordAr, keywordEn: t.seo?.focusKeywordEn, ogImage: t.seo?.ogImage || t.post?.coverImage,
      defaultOgImage: settings.defaultOgImage ?? "/og-default.png", canonicalUrl: t.seo?.canonicalUrl, noIndex: t.seo?.noIndex,
      jsonLd: t.seo?.jsonLdSchema ? JSON.stringify(t.seo.jsonLdSchema) : null, duplicates, extra,
    });
    return { key: t.key, label: t.label, path: t.path, editHref: t.editHref, audit, seo: t.seo, kind: t.kind };
  });
  const average = rows.length ? Math.round(rows.reduce((s, r) => s + r.audit.score, 0) / rows.length) : 100;
  return { rows, average };
}
