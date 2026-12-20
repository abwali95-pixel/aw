import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { MANAGED_ROUTES } from "@/lib/seo";
import { SeoEditor } from "@/components/admin/seo-editor";
import { saveRouteSeo } from "../../../_actions/site";

export default async function EditSeo({ searchParams }: { searchParams: Promise<{ route?: string; post?: string }> }) {
  const { route, post: postId } = await searchParams;
  const settings = await db.siteSettings.findUniqueOrThrow({ where: { id: "site" } });
  let key: string, path: string, label: string, fallback: { ar: string; en: string };
  if (postId) {
    const post = await db.blogPost.findUnique({ where: { id: postId } });
    if (!post) notFound();
    key = `post:${post.id}`; path = `/blog/${post.slug}`; label = post.titleEn; fallback = { ar: post.titleAr, en: post.titleEn };
  } else if (route && (MANAGED_ROUTES as readonly string[]).includes(route)) {
    key = route; path = route; label = route === "/" ? "Home" : route; fallback = { ar: settings.brandNameAr, en: settings.brandNameEn };
  } else notFound();
  const seo = postId ? await db.seoConfig.findUnique({ where: { blogPostId: postId } }) : await db.seoConfig.findUnique({ where: { routePath: key } });

  return (
    <>
      <div className="admin-top"><div className="grid gap-1"><Link href="/admin/seo" className="link text-sm">← SEO center</Link><h1>SEO: {label}</h1><p dir="ltr">{settings.siteUrl}/ar{path === "/" ? "" : path} · /en{path === "/" ? "" : path}</p></div></div>
      <SeoEditor
        key={key}
        action={saveRouteSeo.bind(null, key)}
        siteUrl={settings.siteUrl}
        path={path}
        defaultOgImage={settings.defaultOgImage ?? "/og-default.png"}
        fallbackTitle={fallback}
        initial={{
          metaTitleAr: seo?.metaTitleAr ?? "", metaTitleEn: seo?.metaTitleEn ?? "", metaDescAr: seo?.metaDescAr ?? "", metaDescEn: seo?.metaDescEn ?? "",
          focusKeywordAr: seo?.focusKeywordAr ?? "", focusKeywordEn: seo?.focusKeywordEn ?? "", ogImage: seo?.ogImage ?? "", canonicalUrl: seo?.canonicalUrl ?? "",
          noIndex: seo?.noIndex ?? false, noFollow: seo?.noFollow ?? false, sitemapPriority: seo?.sitemapPriority ?? 0.7, changeFreq: seo?.changeFreq ?? "monthly",
          jsonLdSchema: seo?.jsonLdSchema ? JSON.stringify(seo.jsonLdSchema, null, 2) : "",
        }}
      />
    </>
  );
}
