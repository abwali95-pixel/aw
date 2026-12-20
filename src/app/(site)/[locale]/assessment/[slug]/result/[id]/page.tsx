import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Level } from "@/components/site/blocks";
import { getT, getTiers } from "@/lib/content";
import { db, readOr } from "@/lib/db";
import { isLocale, localeHref, pick, pickList } from "@/lib/i18n";
import { weakestCategory, type CategoryScore } from "@/lib/assessment";

type Props = { params: Promise<{ locale: string; slug: string; id: string }> };

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function ResultPage({ params }: Props) {
  const { locale, slug, id } = await params;
  if (!isLocale(locale)) notFound();
  const sub = await readOr(() => db.assessmentSubmission.findUnique({ where: { id }, include: { assessment: true } }), null);
  if (!sub || sub.assessment.slug !== slug) notFound();
  const [t, tiers] = await Promise.all([getT(locale), getTiers()]);
  const tier = tiers.find((x) => x.level === sub.assignedTier) ?? tiers[0];
  const cats = (Array.isArray(sub.categoryScores) ? sub.categoryScores : []) as CategoryScore[];
  const weak = weakestCategory(cats);
  const perfect = !weak || weak.score === weak.max;

  return (
    <>
      <section className="band cta-band">
        <div className="grid-2 items-center">
          <div className="grid gap-3">
            <p className="text-lg">{t("assessment.yourLevel")}</p>
            <h1 className="text-[clamp(52px,8vw,96px)]">{tier ? pick(tier, "name", locale) : sub.assignedTier}</h1>
            <p className="text-xl" dir={locale === "ar" ? "rtl" : "ltr"}>{sub.totalScore} {t("assessment.points")} {sub.maxScore}</p>
          </div>
          <div className="grid gap-4">
            {cats.map((c) => (
              <div key={c.category} className="grid gap-1.5">
                <div className="flex justify-between gap-3"><span>{t(`assessment.cat${c.category}`)}</span><b dir="ltr">{c.score} / {c.max}</b></div>
                <div className="bar" style={{ background: "#00000055" }}><i style={{ width: `${c.max ? (c.score / c.max) * 100 : 0}%`, background: "#fff" }} /></div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="band grid gap-4">
        <h2>{perfect ? t("assessment.fullMarks") : `${t("assessment.startHere")}: ${t(`assessment.cat${weak.category}`)}`}</h2>
        <p className="lead">{perfect ? t("assessment.fullMarksBody") : t(`assessment.feedback${weak.category}`)}</p>
        {tier ? (
          <div className="card mt-3 max-w-[640px]">
            <Level value={tier.level} />
            <h3>{t("assessment.track")}: {pick(tier, "name", locale)}</h3>
            <ul>{pickList(tier, "syllabus", locale).map((s) => <li key={s}>{s}</li>)}</ul>
          </div>
        ) : null}
        <div className="flex flex-wrap gap-3">
          <Link href={localeHref(locale, "/contact")} className="btn btn-primary">{t("assessment.enrol")}</Link>
          <Link href={localeHref(locale, `/assessment/${slug}`)} className="btn">{t("assessment.retake")}</Link>
        </div>
      </section>
    </>
  );
}
