import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/ui/icon";
import { Portrait } from "@/components/site/portrait";
import { ContactForm } from "@/components/site/contact-form";
import { Level, PostCard, SectionHead } from "@/components/site/blocks";
import { SocialRow } from "@/components/site/footer";
import { getBlocks, getCaseStudies, getMetrics, getPublishedPosts, getSettings, getSocials, getT, getTiers } from "@/lib/content";
import { isLocale, localeHref, pick, pickList, type Locale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { contactLabels } from "@/lib/labels";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? buildMetadata({ locale, path: "/" }) : {};
}

export default async function HomePage({ params }: Props) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale: Locale = raw;
  const [t, settings, metrics, markets, services, steps, cases, tiers, posts, socials] = await Promise.all([
    getT(locale), getSettings(), getMetrics(), getBlocks("markets"), getBlocks("core_services"), getBlocks("method_steps"),
    getCaseStudies(), getTiers(), getPublishedPosts(), getSocials(),
  ]);
  const work = cases[0];

  return (
    <>
      <section className="band hero">
        <div className="hero-text">
          <span className="eb">{t("home.eyebrow")}</span>
          <h1>{t("home.title")}<em>{t("home.titleAccent")}</em></h1>
          <p className="lead">{t("home.lead")}</p>
          <div className="flex flex-wrap items-center gap-3">
            <Link href={localeHref(locale, "/assessment")} className="btn btn-primary">{t("home.ctaPrimary")} <Icon name="arrow" className="flip" /></Link>
            <a href={`/api/cv?locale=${locale}`} className="btn btn-ghost"><Icon name="download" />{t("common.downloadCv")}</a>
          </div>
        </div>
        <div className="portrait-col">
          <Portrait photoUrl={settings.photoUrl} alt={pick(settings, "brandName", locale)} status={pick(settings, "availability", locale)} />
          <div className="signature"><b>{pick(settings, "brandName", locale)}</b><span>{t("home.signatureRole")}</span></div>
        </div>
        <div className="glance">
          <div className="flex items-center justify-between gap-3"><span className="eb">{t("home.glanceTitle")}</span><span className="mut text-sm">{t("home.glanceSource")}</span></div>
          <div className="glance-grid">
            {metrics.slice(0, 4).map((m) => (
              <div key={m.id}>
                <span className="ic"><Icon name={m.icon} /></span>
                <b dir="ltr">{m.value}</b>
                <h3>{pick(m, "label", locale)}</h3>
                {pick(m, "detail", locale) ? <p>{pick(m, "detail", locale)}</p> : null}
              </div>
            ))}
          </div>
        </div>
      </section>

      {markets.length ? (
        <section className="band" style={{ paddingBlock: 0 }}>
          <div className="markets">
            <span className="eb">{t("home.marketsTitle")}</span>
            <div className="tiles">{markets.map((m) => <span key={m.id}>{pick(m, "title", locale)}</span>)}</div>
          </div>
        </section>
      ) : null}

      <section className="band">
        <div className="trio">
          <div>
            <span className="eb">{t("home.servicesTitle")}</span>
            {services.map((s) => (
              <Link key={s.id} href={localeHref(locale, s.href || "/services")} className="svc">
                <span className="ic"><Icon name={s.icon || "chart"} /></span>
                <div><h3>{pick(s, "title", locale)}</h3><p>{pick(s, "body", locale)}</p></div>
              </Link>
            ))}
            <Link href={localeHref(locale, "/services")} className="link">{t("home.servicesAll")} <Icon name="arrow" className="flip" /></Link>
          </div>
          {work ? (
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="eb">{t("home.workTitle")}</span>
                <Link href={localeHref(locale, "/about")} className="link text-sm">{t("home.workLink")} <Icon name="arrow" className="flip" /></Link>
              </div>
              <article className="work">
                <div className="screen" dir="ltr" aria-hidden="true">
                  <div className="panel">
                    <span>{work.headlineLabelEn}</span><b>{work.headline}</b>
                    <svg viewBox="0 0 200 70" preserveAspectRatio="none">
                      <defs><linearGradient id="wa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c8364a" stopOpacity=".5" /><stop offset="1" stopColor="#c8364a" stopOpacity="0" /></linearGradient></defs>
                      <path d="M0 62 L20 60 L40 58 L60 54 L80 50 L100 44 L115 40 L130 30 L150 26 L170 14 L200 4 L200 70 L0 70Z" fill="url(#wa)" />
                      <path d="M0 62 L20 60 L40 58 L60 54 L80 50 L100 44 L115 40 L130 30 L150 26 L170 14 L200 4" fill="none" stroke="#ec5a6e" strokeWidth="2" />
                    </svg>
                  </div>
                  <div className="panel">
                    <span>{t("home.workPanelTitle")}</span><b>{t("home.workPanelValue")}</b><em>{t("home.workPanelNote")}</em>
                    <svg viewBox="0 0 100 70" preserveAspectRatio="none">
                      {[60, 54, 50, 44, 38, 34, 28, 24].map((h, k) => <rect key={k} x={k * 12.5 + 2} y={70 - h} width="8" height={h} rx="2" fill={k > 5 ? "#ec5a6e" : "#c8364a66"} />)}
                    </svg>
                  </div>
                </div>
                <div className="body">
                  <h3 className="text-xl">{pick(work, "title", locale)}</h3>
                  <span className="mut text-sm">{pick(work, "subtitle", locale)}</span>
                  <p className="mut text-[15px]">{pick(work, "body", locale)}</p>
                  <div className="chips">{pickList(work, "tags", locale).map((tag) => <span key={tag} className="chip">{tag}</span>)}</div>
                  <p className="mut text-sm">{t("home.workChartNote")}</p>
                </div>
              </article>
            </div>
          ) : null}
          <div>
            <span className="eb">{t("home.contactEyebrow")}</span>
            <h2 className="text-[26px]">{t("home.contactTitle")}</h2>
            <p className="mut text-[15px]">{t("home.contactLead")}</p>
            <ContactForm locale={locale} category="GENERAL" labels={contactLabels(t)} showPhone={false} idPrefix="home" />
            <SocialRow socials={socials.filter((s) => s.showInFooter)} locale={locale} />
          </div>
        </div>
      </section>

      <section className="band soft">
        <SectionHead title={t("home.methodTitle")} lead={t("home.methodLead")} />
        <div className="steps">
          {steps.map((s) => <div key={s.id}><h3>{pick(s, "title", locale)}</h3><p className="mut">{pick(s, "body", locale)}</p></div>)}
        </div>
      </section>

      <section className="band">
        <div className="grid-2 items-center">
          <div className="grid gap-4">
            <span className="eb">{t("home.assessEyebrow")}</span>
            <h2>{t("home.assessTitle")}</h2>
            <p className="lead">{t("home.assessLead")}</p>
            <div><Link href={localeHref(locale, "/assessment")} className="btn btn-primary">{t("home.assessCta")}</Link></div>
          </div>
          <div className="grid gap-2.5">
            {tiers.map((tier, k) => (
              <div key={tier.id} className="card flex flex-row items-center justify-between" style={{ padding: "16px 20px", ...(k === 3 ? { background: "var(--brand)", color: "#fff", borderColor: "var(--brand)" } : {}) }}>
                <b>{pick(tier, "name", locale)}</b><Level value={tier.level} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {posts.length ? (
        <section className="band soft">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
            <h2>{t("home.blogTitle")}</h2>
            <Link href={localeHref(locale, "/blog")} className="link">{t("common.allArticles")} <Icon name="arrow" className="flip" /></Link>
          </div>
          <div className="grid-2">{posts.slice(0, 2).map((p, i) => <PostCard key={p.id} post={p} index={i} locale={locale} minRead={t("common.minRead")} />)}</div>
        </section>
      ) : null}
    </>
  );
}
