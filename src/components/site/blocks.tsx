/* eslint-disable @next/next/no-img-element -- cover images can be on any storage host */
import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { localeHref, pick, type Locale } from "@/lib/i18n";
import type { BlogPost } from "@/generated/prisma/client";

export function Level({ value }: { value: number }) {
  return (
    <span className="level" aria-hidden="true">
      {[0, 1, 2, 3].map((i) => <i key={i} className={i <= value ? "on" : undefined} />)}
    </span>
  );
}

export function SectionHead({ title, lead, eyebrow }: { title: string; lead?: string; eyebrow?: string }) {
  return (
    <div className="section-head">
      {eyebrow ? <span className="eb">{eyebrow}</span> : null}
      <h2>{title}</h2>
      {lead ? <p>{lead}</p> : null}
    </div>
  );
}

export function PostCover({ post, index, locale }: { post: Pick<BlogPost, "coverImage" | "coverAltAr" | "coverAltEn">; index: number; locale: Locale }) {
  if (post.coverImage) {
    return <div className="post-cover"><img src={post.coverImage} alt={pick(post, "coverAlt", locale)} /></div>;
  }
  const bars = index % 2 ? [30, 48, 66, 84, 100] : [92, 74, 50, 34, 18];
  return (
    <div className="post-cover" aria-hidden="true">
      {bars.map((h, j) => <i key={j} className={j === (index % 2 ? 4 : 0) ? "r" : undefined} style={{ height: `${h}%` }} />)}
    </div>
  );
}

export function PostCard({ post, index, locale, minRead }: { post: BlogPost; index: number; locale: Locale; minRead: string }) {
  return (
    <Link href={localeHref(locale, `/blog/${post.slug}`)} className="card" style={{ padding: "14px 14px 24px" }}>
      <PostCover post={post} index={index} locale={locale} />
      <div className="grid gap-2 px-2.5 pt-1.5">
        <span className="link text-sm">{pick(post, "category", locale)}</span>
        <h3 className="text-[23px]">{pick(post, "title", locale)}</h3>
        <p className="mut">{pick(post, "excerpt", locale)}</p>
        <span className="mut text-sm">{post.readingTimeMin} {minRead}</span>
      </div>
    </Link>
  );
}

export function CtaBand({ locale, title, lead, primary, secondary }: {
  locale: Locale; title: string; lead: string; primary: { href: string; label: string }; secondary?: { href: string; label: string };
}) {
  return (
    <section className="band cta-band">
      <div className="grid-2 items-center">
        <div className="grid gap-4"><h2>{title}</h2><p className="lead">{lead}</p></div>
        <div className="flex flex-wrap gap-3 md:justify-end">
          <Link href={localeHref(locale, primary.href)} className="btn btn-white">{primary.label} <Icon name="arrow" className="flip" /></Link>
          {secondary ? <Link href={localeHref(locale, secondary.href)} className="btn" style={{ background: "transparent", color: "#fff", borderColor: "#ffffff80" }}>{secondary.label}</Link> : null}
        </div>
      </div>
    </section>
  );
}
