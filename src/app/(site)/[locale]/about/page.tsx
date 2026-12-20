import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/ui/icon";
import { CtaBand, SectionHead } from "@/components/site/blocks";
import { getBlocks, getCredentials, getMetrics, getSettings, getT, getTimeline } from "@/lib/content";
import { isLocale, localeHref, pick } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? buildMetadata({ locale, path: "/about" }) : {};
}

export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [t, settings, metrics, principles, timeline, credentials] = await Promise.all([
    getT(locale), getSettings(), getMetrics(), getBlocks("principles"), getTimeline(), getCredentials(),
  ]);

  return (
    <>
      <section className="band page-hero">
        <div className="inner">
          <span className="pill"><i />{t("about.eyebrow")}</span>
          <h1>{pick(settings, "brandName", locale)}</h1>
          <p className="lead" style={{ fontSize: 20 }}>{t("about.lead")}</p>
          <div className="flex flex-wrap gap-3">
            <a href={`/api/cv?locale=${locale}`} className="btn btn-primary"><Icon name="download" />{t("common.downloadCv")}</a>
            <Link href={localeHref(locale, "/contact")} className="btn">{t("about.book")}</Link>
          </div>
        </div>
      </section>
      <section className="band" style={{ paddingTop: 0 }}>
        <div className="metrics-row">{metrics.map((m) => <div key={m.id}><b dir="ltr">{m.value}</b><span>{pick(m, "label", locale)}</span></div>)}</div>
      </section>
      <section className="band" style={{ paddingTop: 0 }}>
        <div className="grid-2">
          <h2>{t("about.storyTitle")}</h2>
          <div className="grid gap-4 text-lg mut">{t("about.story").split(/\n\n+/).map((p, i) => <p key={i}>{p}</p>)}</div>
        </div>
      </section>
      <section className="band soft">
        <SectionHead title={t("about.principlesTitle")} />
        <div className="grid-4">
          {principles.map((p) => (
            <div key={p.id} className="card"><span className="ic"><Icon name={p.icon || "chart"} /></span><h3>{pick(p, "title", locale)}</h3><p className="mut">{pick(p, "body", locale)}</p></div>
          ))}
        </div>
      </section>
      <section className="band">
        <div className="grid-2 items-start">
          <div className="grid gap-3 md:sticky md:top-28"><h2>{t("about.careerTitle")}</h2><p className="mut">{t("about.careerLead")}</p></div>
          <div className="timeline">
            {timeline.map((e) => (
              <div key={e.id}>
                <span className="mut text-sm">{pick(e, "period", locale)}{pick(e, "place", locale) ? `, ${pick(e, "place", locale)}` : ""}</span>
                <h3>{pick(e, "title", locale)}</h3>
                <span className="co" dir="ltr">{e.company}</span>
                <p className="mut">{pick(e, "body", locale)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="band soft">
        <SectionHead title={t("about.credentialsTitle")} />
        <div className="grid-4">{credentials.map((c) => <div key={c.id} className="card"><p>{pick(c, "text", locale)}</p></div>)}</div>
      </section>
      <CtaBand locale={locale} title={t("services.ctaTitle")} lead={t("services.ctaLead")} primary={{ href: "/contact", label: t("common.letsTalk") }} secondary={{ href: "/assessment", label: t("home.ctaPrimary") }} />
    </>
  );
}
