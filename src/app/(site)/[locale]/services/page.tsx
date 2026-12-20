import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/ui/icon";
import { CtaBand, Level, SectionHead } from "@/components/site/blocks";
import { getBlocks, getSettings, getT, getTiers } from "@/lib/content";
import { isLocale, localeHref, pick, pickList } from "@/lib/i18n";
import { buildMetadata, jsonLdString } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? buildMetadata({ locale, path: "/services" }) : {};
}

export default async function ServicesPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [t, tiers, diagnostics, settings] = await Promise.all([getT(locale), getTiers(), getBlocks("diagnostics"), getSettings()]);
  const courses = tiers.map((tier) => ({
    "@context": "https://schema.org", "@type": "Course", name: pick(tier, "name", locale), description: pick(tier, "audience", locale),
    provider: { "@type": "Person", name: settings.brandNameEn, url: settings.siteUrl }, inLanguage: locale,
  }));

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(courses) }} />
      <section className="band page-hero"><div className="inner"><h1>{t("services.title")}</h1><p className="lead" style={{ fontSize: 20 }}>{t("services.lead")}</p></div></section>
      <section className="band" style={{ paddingTop: 0 }}>
        <SectionHead title={t("services.trackA")} lead={t("services.trackALead")} />
        <div className="tiers">
          {tiers.map((tier) => (
            <div key={tier.id}>
              <Level value={tier.level} />
              <h3 className="text-[27px]">{pick(tier, "name", locale)}</h3>
              <p className="mut">{pick(tier, "audience", locale)}</p>
              <ul>{pickList(tier, "syllabus", locale).map((s) => <li key={s}>{s}</li>)}</ul>
              {pick(tier, "format", locale) ? <p className="mut text-sm">{pick(tier, "format", locale)}</p> : null}
            </div>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href={localeHref(locale, "/assessment")} className="btn btn-primary">{t("services.findLevel")}</Link>
          <Link href={localeHref(locale, "/contact")} className="btn">{t("services.workshop")}</Link>
        </div>
      </section>
      <section className="band soft">
        <SectionHead title={t("services.trackB")} lead={t("services.trackBLead")} />
        <div className="grid-3">
          {diagnostics.map((d) => (
            <div key={d.id} className="card"><span className="ic"><Icon name={d.icon || "scope"} /></span><h3 className="text-[21px]">{pick(d, "title", locale)}</h3><p className="mut">{pick(d, "body", locale)}</p></div>
          ))}
        </div>
        <div className="mt-8"><Link href={localeHref(locale, "/contact")} className="btn btn-primary">{t("services.diagnosisCta")}</Link></div>
        <p className="mut mt-12 border-t pt-5 text-sm" style={{ borderColor: "var(--line)" }}>{t("services.brokerage")}</p>
      </section>
      <CtaBand locale={locale} title={t("services.ctaTitle")} lead={t("services.ctaLead")} primary={{ href: "/contact", label: t("common.letsTalk") }} secondary={{ href: "/assessment", label: t("home.ctaPrimary") }} />
    </>
  );
}
