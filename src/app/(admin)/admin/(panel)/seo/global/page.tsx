import Link from "next/link";
import { db } from "@/lib/db";
import { ActionForm, Bilingual, Field } from "@/components/admin/form";
import { AI_CRAWLERS } from "@/lib/seo-audit";
import { saveSettings } from "../../../_actions/site";

export default async function GlobalSeo() {
  const s = await db.siteSettings.findUniqueOrThrow({ where: { id: "site" } });
  return (
    <>
      <div className="admin-top"><div className="grid gap-1"><Link href="/admin/seo" className="link text-sm">← SEO center</Link><h1>Global SEO</h1><p>Defaults every page falls back to, search engine verification, robots.txt and site-wide structured data.</p></div></div>
      <div className="grid gap-5 xl:grid-cols-2">
        <section className="panel">
          <h2>Defaults</h2>
          <ActionForm action={saveSettings}>
            <Bilingual name="titleTemplate" label="Title template (%s = page title)" defaults={{ ar: s.titleTemplateAr, en: s.titleTemplateEn }} required />
            <Bilingual name="defaultDesc" label="Default description" defaults={{ ar: s.defaultDescAr, en: s.defaultDescEn }} textarea />
            <Field label="X (Twitter) handle" name="twitterHandle" defaultValue={s.twitterHandle} ltr placeholder="@handle" />
            <Field label="Default share image link" name="defaultOgImage" defaultValue={s.defaultOgImage} ltr help="Empty uses /og-default.png. Or upload below." />
          </ActionForm>
          <ActionForm action={saveSettings} submitLabel="Upload share image">
            <label className="field" htmlFor="ogFile">New default share image (1200×630 PNG or JPG)<input id="ogFile" name="ogFile" type="file" accept="image/*" className="input" required /></label>
          </ActionForm>
        </section>
        <section className="panel">
          <h2>Search engine verification</h2>
          <ActionForm action={saveSettings}>
            <Field label="Google Search Console (content of the google-site-verification tag)" name="googleVerification" defaultValue={s.googleVerification} ltr />
            <Field label="Bing Webmaster Tools (msvalidate.01)" name="bingVerification" defaultValue={s.bingVerification} ltr />
            <Field label="Yandex" name="yandexVerification" defaultValue={s.yandexVerification} ltr />
          </ActionForm>
        </section>
        <section className="panel">
          <h2>robots.txt</h2>
          <ActionForm action={saveSettings}>
            <input type="hidden" name="__booleans" value="blockAiCrawlers" />
            <label className="field" htmlFor="robotsTxt">Rules (the sitemap line is added automatically)<textarea id="robotsTxt" name="robotsTxt" className="input font-mono text-sm" dir="ltr" rows={8} defaultValue={s.robotsTxt ?? ""} /></label>
            <label className="field ck inline" htmlFor="blockAiCrawlers"><input id="blockAiCrawlers" name="blockAiCrawlers" type="checkbox" defaultChecked={s.blockAiCrawlers} style={{ width: 20, height: 20 }} /> Block AI training crawlers ({AI_CRAWLERS.join(", ")})</label>
            <p className="counter">Blocking them keeps your content out of AI training sets, but also out of AI search answers such as ChatGPT search and Perplexity.</p>
          </ActionForm>
          <a className="link text-sm" href="/robots.txt" target="_blank" rel="noopener">View live robots.txt</a>
        </section>
        <section className="panel">
          <h2>Site-wide structured data</h2>
          <ActionForm action={saveSettings}>
            <label className="field" htmlFor="globalJsonLd">JSON-LD added to every page (Person, Organization or ProfessionalService)
              <textarea id="globalJsonLd" name="globalJsonLd" className="input font-mono text-sm" dir="ltr" rows={14} defaultValue={s.globalJsonLd ? JSON.stringify(s.globalJsonLd, null, 2) : ""} />
            </label>
            <p className="counter">Checked before saving. Test the live result with Google’s Rich Results Test.</p>
          </ActionForm>
        </section>
      </div>
    </>
  );
}
