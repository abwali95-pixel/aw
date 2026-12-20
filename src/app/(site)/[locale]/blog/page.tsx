import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PostCard } from "@/components/site/blocks";
import { getPublishedPosts, getT } from "@/lib/content";
import { isLocale, localeHref, pick } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ cat?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? buildMetadata({ locale, path: "/blog" }) : {};
}

export default async function BlogPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const { cat } = await searchParams;
  if (!isLocale(locale)) notFound();
  const [t, posts] = await Promise.all([getT(locale), getPublishedPosts()]);
  const categories = [...new Set(posts.map((p) => pick(p, "category", locale)))];
  const shown = cat ? posts.filter((p) => pick(p, "category", locale) === cat) : posts;

  return (
    <>
      <section className="band page-hero" style={{ paddingBottom: 32 }}>
        <div className="inner">
          <h1>{t("blog.title")}</h1>
          <nav className="flex flex-wrap gap-2" aria-label={t("blog.title")}>
            <Link href={localeHref(locale, "/blog")} className="btn btn-sm" aria-pressed={!cat}>{t("blog.all")}</Link>
            {categories.map((c) => (
              <Link key={c} href={`${localeHref(locale, "/blog")}?cat=${encodeURIComponent(c)}`} className="btn btn-sm" aria-pressed={cat === c}>{c}</Link>
            ))}
          </nav>
        </div>
      </section>
      <section className="band" style={{ paddingTop: 0 }}>
        {shown.length ? (
          <div className="grid-2">{shown.map((p, i) => <PostCard key={p.id} post={p} index={i} locale={locale} minRead={t("common.minRead")} />)}</div>
        ) : <p className="mut">{t("blog.empty")}</p>}
      </section>
    </>
  );
}
