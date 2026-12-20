import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { PostCover } from "@/components/site/blocks";
import { getPost, getPublishedPosts, getSettings, getT } from "@/lib/content";
import { db, readOr } from "@/lib/db";
import { formatDate, isLocale, localeHref, pick } from "@/lib/i18n";
import { absoluteUrl, buildMetadata, jsonLdString } from "@/lib/seo";

type Props = { params: Promise<{ locale: string; slug: string }> };

const seoFor = (postId: string) => readOr(() => db.seoConfig.findUnique({ where: { blogPostId: postId } }), null);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const post = await getPost(slug);
  if (!post) return {};
  return buildMetadata({
    locale, path: `/blog/${post.slug}`, seo: await seoFor(post.id), type: "article",
    title: pick(post, "title", locale), description: pick(post, "excerpt", locale), image: post.coverImage,
    publishedTime: post.publishedAt?.toISOString(),
  });
}

export default async function PostPage({ params }: Props) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const post = await getPost(slug);
  if (!post) notFound();
  const [t, settings, all, seo] = await Promise.all([getT(locale), getSettings(), getPublishedPosts(), seoFor(post.id)]);
  const url = absoluteUrl(settings.siteUrl, localeHref(locale, `/blog/${post.slug}`));
  const article = seo?.jsonLdSchema ?? {
    "@context": "https://schema.org", "@type": "BlogPosting",
    headline: pick(post, "title", locale), description: pick(post, "excerpt", locale), inLanguage: locale,
    datePublished: post.publishedAt?.toISOString(), dateModified: post.updatedAt.toISOString(),
    author: { "@type": "Person", name: settings.brandNameEn, url: settings.siteUrl },
    mainEntityOfPage: url, ...(post.coverImage ? { image: post.coverImage } : {}),
  };
  const breadcrumbs = {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: pick(settings, "brandName", locale), item: absoluteUrl(settings.siteUrl, localeHref(locale, "/")) },
      { "@type": "ListItem", position: 2, name: t("blog.title"), item: absoluteUrl(settings.siteUrl, localeHref(locale, "/blog")) },
      { "@type": "ListItem", position: 3, name: pick(post, "title", locale), item: url },
    ],
  };

  return (
    <article className="band">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString([article, breadcrumbs]) }} />
      <div className="mx-auto grid max-w-[720px] gap-6">
        <Link href={localeHref(locale, "/blog")} className="link text-sm">{t("common.allArticles")}</Link>
        <h1>{pick(post, "title", locale)}</h1>
        <p className="mut text-sm">{post.publishedAt ? formatDate(post.publishedAt, locale) : null} · {post.readingTimeMin} {t("common.minRead")} · {pick(post, "category", locale)}</p>
        <PostCover post={post} index={all.findIndex((p) => p.id === post.id)} locale={locale} />
        <div className="prose-post"><ReactMarkdown remarkPlugins={[remarkGfm]}>{pick(post, "content", locale)}</ReactMarkdown></div>
        <div className="border-t pt-6" style={{ borderColor: "var(--line)" }}>
          <Link href={localeHref(locale, "/assessment")} className="btn btn-primary">{t("home.ctaPrimary")}</Link>
        </div>
      </div>
    </article>
  );
}
