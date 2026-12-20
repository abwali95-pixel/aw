import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/ui/icon";
import { SectionHead } from "@/components/site/blocks";
import { PipelineCalculator } from "@/components/site/calculator";
import { InvoiceButton } from "@/components/site/invoice-button";
import { getHubItems, getT, getTiers } from "@/lib/content";
import { isLocale, localeHref, pick } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ tab?: string; tier?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? buildMetadata({ locale, path: "/hub" }) : {};
}

export default async function HubPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const { tab = "free", tier } = await searchParams;
  if (!isLocale(locale)) notFound();
  const [t, items, tiers] = await Promise.all([getT(locale), getHubItems(), getTiers()]);
  const tabs = [["free", t("hub.tabFree")], ["store", t("hub.tabStore")], ["library", t("hub.tabLibrary")]] as const;
  const base = localeHref(locale, "/hub");
  const tierFilter = tier === undefined ? null : Number(tier);
  const tierName = (level: number) => { const x = tiers.find((tr) => tr.level === level); return x ? pick(x, "name", locale) : String(level); };

  return (
    <>
      <section className="band page-hero" style={{ paddingBottom: 32 }}>
        <div className="inner">
          <h1>{t("hub.title")}</h1>
          <nav className="flex flex-wrap gap-2" aria-label={t("hub.title")}>
            {tabs.map(([key, label]) => <Link key={key} href={`${base}?tab=${key}`} className="btn" aria-selected={tab === key} role="tab">{label}</Link>)}
          </nav>
        </div>
      </section>

      {tab === "free" ? (
        <>
          <section className="band soft">
            <SectionHead title={t("hub.calcTitle")} />
            <PipelineCalculator labels={{
              target: t("hub.calcTarget"), deal: t("hub.calcDeal"), l2m: t("hub.calcL2m"), m2p: t("hub.calcM2p"), win: t("hub.calcWin"),
              cycle: t("hub.calcCycle"), uplift: t("hub.calcUplift"), needed: t("hub.calcNeeded"), deals: t("hub.calcDeals"),
              proposals: t("hub.calcProposals"), meetings: t("hub.calcMeetings"), leads: t("hub.calcLeads"), open: t("hub.calcOpen"), lift: t("hub.calcLift"),
            }} />
          </section>
          <section className="band">
            <SectionHead title={t("hub.freeTitle")} />
            <div className="grid-3">
              {items.filter((x) => x.type === "FREE_TEMPLATE").map((x) => (
                <div key={x.id} className="card">
                  <span className="ic"><Icon name="box" /></span>
                  <h3>{pick(x, "title", locale)}</h3>
                  <p className="mut">{pick(x, "description", locale)}</p>
                  <div><a href={`/api/hub/${x.id}?locale=${locale}`} className="btn btn-sm"><Icon name="download" />{t("hub.download")}</a></div>
                </div>
              ))}
            </div>
          </section>
        </>
      ) : null}

      {tab === "store" ? (
        <section className="band" style={{ paddingTop: 0 }}>
          <div className="grid-3">
            {items.filter((x) => x.type === "PAID_SYSTEM" || x.type === "PAID_INTELLIGENCE").map((x) => (
              <div key={x.id} className="card">
                <h3 className="text-[22px]">{pick(x, "title", locale)}</h3>
                <p className="mut">{pick(x, "description", locale)}</p>
                <b className="text-3xl" dir="ltr">{x.price ? `$${x.price.toLocaleString("en-US")}` : t("hub.byScope")}</b>
                <div>
                  <InvoiceButton itemId={x.id} itemTitle={pick(x, "title", locale)} locale={locale} labels={{
                    request: t("hub.requestInvoice"), fullName: t("forms.fullName"), company: t("forms.company"), email: t("forms.email"),
                    whatsapp: t("forms.whatsapp"), notes: t("forms.notes"), send: t("forms.sendRequest"), sending: t("forms.sending"),
                    sent: t("hub.invoiceSent"), error: t("forms.error"), close: t("common.close"),
                  }} />
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {tab === "library" ? (
        <section className="band" style={{ paddingTop: 0 }}>
          <div className="mb-5 flex flex-wrap gap-2">
            <Link href={`${base}?tab=library`} className="btn btn-sm" aria-pressed={tierFilter === null}>{t("hub.allLevels")}</Link>
            {tiers.map((tr) => <Link key={tr.id} href={`${base}?tab=library&tier=${tr.level}`} className="btn btn-sm" aria-pressed={tierFilter === tr.level}>{pick(tr, "name", locale)}</Link>)}
          </div>
          <div className="row-list">
            {items.filter((x) => (x.type === "BOOK_RESOURCE" || x.type === "VIDEO_RESOURCE") && (tierFilter === null || x.tierLevel === tierFilter)).map((x) => (
              <div key={x.id}>
                <div><h3>{pick(x, "title", locale)}</h3><p className="mut">{pick(x, "description", locale)}</p></div>
                <div className="flex items-center gap-3">
                  <span className="chip">{tierName(x.tierLevel)}</span>
                  {x.externalUrl ? <a href={x.externalUrl} target="_blank" rel="noopener noreferrer" className="btn btn-sm">{t("hub.open")}</a> : null}
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </>
  );
}
