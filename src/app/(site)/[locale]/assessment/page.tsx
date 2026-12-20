import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Level, SectionHead } from "@/components/site/blocks";
import { getActiveAssessments, getT, getTiers } from "@/lib/content";
import { isLocale, localeHref, pick } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? buildMetadata({ locale, path: "/assessment" }) : {};
}

export default async function AssessmentsPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [t, assessments, tiers] = await Promise.all([getT(locale), getActiveAssessments(), getTiers()]);
  if (assessments.length === 1) redirect(localeHref(locale, `/assessment/${assessments[0].slug}`));

  return (
    <>
      <section className="band page-hero">
        <div className="inner"><h1>{assessments.length ? t("assessment.title") : t("assessment.none")}</h1></div>
        <div className="mt-9 grid gap-4">
          {assessments.map((a) => (
            <div key={a.id} className="card row-list">
              <div style={{ border: 0, padding: 0 }}>
                <div className="grid gap-1.5"><h2 className="text-[27px]">{pick(a, "title", locale)}</h2><p className="mut">{pick(a, "description", locale)}</p></div>
                <Link href={localeHref(locale, `/assessment/${a.slug}`)} className="btn btn-primary">{t("assessment.start")}</Link>
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="band soft">
        <SectionHead title={t("assessment.resultsTitle")} />
        <div className="grid-4">{tiers.map((tier) => <div key={tier.id} className="card"><Level value={tier.level} /><h3>{pick(tier, "name", locale)}</h3><p className="mut">{pick(tier, "audience", locale)}</p></div>)}</div>
      </section>
    </>
  );
}
