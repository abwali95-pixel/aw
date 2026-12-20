"use client";
import { useMemo, useState } from "react";
import { ActionForm } from "@/components/admin/form";
import { auditSeo, SEO_LIMITS, validateJsonLd } from "@/lib/seo-audit";
import type { ActionState } from "@/lib/admin";

export type SeoValues = {
  metaTitleAr: string; metaTitleEn: string; metaDescAr: string; metaDescEn: string;
  focusKeywordAr: string; focusKeywordEn: string; ogImage: string; canonicalUrl: string;
  noIndex: boolean; noFollow: boolean; sitemapPriority: number; changeFreq: string; jsonLdSchema: string;
};

function Counter({ value, min, max }: { value: string; min: number; max: number }) {
  const n = value.length;
  return <span dir="ltr" className={`counter ${n > max ? "over" : ""}`} style={{ textAlign: "end" }}>{n} / {max}{n > 0 && n < min ? ` (aim for ${min}+)` : ""}</span>;
}

export function ScoreBadge({ score }: { score: number }) {
  return <span className="score" style={{ background: score >= 85 ? "#16a34a" : score >= 60 ? "#d97706" : "var(--brand)" }}>{score}</span>;
}

/** Per-page SEO editor with live counters, Google and social previews, keyword checks and JSON-LD validation. */
export function SeoEditor({ action, initial, siteUrl, path, defaultOgImage, fallbackTitle }: {
  action: (prev: ActionState, form: FormData) => Promise<ActionState>;
  initial: SeoValues; siteUrl: string; path: string; defaultOgImage: string | null; fallbackTitle: { ar: string; en: string };
}) {
  const [v, setV] = useState(initial);
  const set = <K extends keyof SeoValues>(k: K) => (e: { target: { value: string; checked?: boolean } }) =>
    setV((s) => ({ ...s, [k]: typeof s[k] === "boolean" ? Boolean(e.target.checked) : e.target.value }));
  const audit = useMemo(() => auditSeo({
    titleAr: v.metaTitleAr, titleEn: v.metaTitleEn, descAr: v.metaDescAr, descEn: v.metaDescEn, keywordAr: v.focusKeywordAr, keywordEn: v.focusKeywordEn,
    ogImage: v.ogImage, defaultOgImage, canonicalUrl: v.canonicalUrl, noIndex: v.noIndex, jsonLd: v.jsonLdSchema,
  }), [v, defaultOgImage]);
  const ld = validateJsonLd(v.jsonLdSchema);
  const host = siteUrl.replace(/^https?:\/\//, "").replace(/\/$/, "");
  const image = v.ogImage || defaultOgImage;

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <ActionForm action={action} submitLabel="Save SEO">
        {(["Ar", "En"] as const).map((L) => (
          <fieldset key={L} className="panel" style={{ margin: 0 }} dir={L === "Ar" ? "rtl" : "ltr"}>
            <legend className="font-semibold">{L === "Ar" ? "العربية" : "English"}</legend>
            <label className="field" htmlFor={`metaTitle${L}`}>{L === "Ar" ? "عنوان البحث" : "Search title"}
              <input id={`metaTitle${L}`} name={`metaTitle${L}`} className="input" value={v[`metaTitle${L}`]} onChange={set(`metaTitle${L}`)} placeholder={L === "Ar" ? fallbackTitle.ar : fallbackTitle.en} />
              <Counter value={v[`metaTitle${L}`]} min={SEO_LIMITS.titleMin} max={SEO_LIMITS.titleMax} />
            </label>
            <label className="field" htmlFor={`metaDesc${L}`}>{L === "Ar" ? "وصف البحث" : "Search description"}
              <textarea id={`metaDesc${L}`} name={`metaDesc${L}`} className="input" rows={3} value={v[`metaDesc${L}`]} onChange={set(`metaDesc${L}`)} />
              <Counter value={v[`metaDesc${L}`]} min={SEO_LIMITS.descMin} max={SEO_LIMITS.descMax} />
            </label>
            <label className="field" htmlFor={`focusKeyword${L}`}>{L === "Ar" ? "الكلمة المفتاحية" : "Focus keyword"}
              <input id={`focusKeyword${L}`} name={`focusKeyword${L}`} className="input" value={v[`focusKeyword${L}`]} onChange={set(`focusKeyword${L}`)} />
            </label>
          </fieldset>
        ))}
        <fieldset className="panel" style={{ margin: 0 }}>
          <legend className="font-semibold">Sharing, indexing and sitemap</legend>
          <label className="field" htmlFor="ogImage">Share image link (1200×630; empty = site default)<input id="ogImage" name="ogImage" className="input" dir="ltr" value={v.ogImage} onChange={set("ogImage")} placeholder={defaultOgImage ?? "/og-default.png"} /></label>
          <label className="field" htmlFor="canonicalUrl">Canonical URL (empty = this page’s own address)<input id="canonicalUrl" name="canonicalUrl" className="input" dir="ltr" value={v.canonicalUrl} onChange={set("canonicalUrl")} /></label>
          <div className="inline">
            <label className="field ck inline" htmlFor="noIndex"><input id="noIndex" name="noIndex" type="checkbox" checked={v.noIndex} onChange={set("noIndex")} style={{ width: 20, height: 20 }} /> Hide from search engines (noindex)</label>
            <label className="field ck inline" htmlFor="noFollow"><input id="noFollow" name="noFollow" type="checkbox" checked={v.noFollow} onChange={set("noFollow")} style={{ width: 20, height: 20 }} /> Don’t follow links (nofollow)</label>
          </div>
          <div className="bi">
            <label className="field" htmlFor="sitemapPriority">Sitemap priority (0–1)<input id="sitemapPriority" name="sitemapPriority" type="number" step="0.1" min="0" max="1" className="input" value={v.sitemapPriority} onChange={set("sitemapPriority")} /></label>
            <label className="field" htmlFor="changeFreq">How often it changes
              <select id="changeFreq" name="changeFreq" className="input" value={v.changeFreq} onChange={set("changeFreq")}>
                {["daily", "weekly", "monthly", "yearly"].map((f) => <option key={f} value={f}>{f}</option>)}
              </select>
            </label>
          </div>
          <label className="field" htmlFor="jsonLdSchema">Structured data for this page (JSON-LD, optional)
            <textarea id="jsonLdSchema" name="jsonLdSchema" className="input font-mono text-sm" dir="ltr" rows={8} value={v.jsonLdSchema} onChange={set("jsonLdSchema")} placeholder='{"@context":"https://schema.org","@type":"ProfessionalService","name":"…"}' />
            <span className={`counter ${ld.ok ? "" : "over"}`}>{v.jsonLdSchema.trim() ? (ld.ok ? "Valid structured data." : ld.messages.join(" ")) : "Leave empty to use the automatic schema."}</span>
          </label>
        </fieldset>
      </ActionForm>
      <aside className="grid content-start gap-4">
        <div className="panel">
          <div className="inline"><ScoreBadge score={audit.score} /><div><b>SEO score</b><p className="counter">Updates as you type</p></div></div>
          <ul className="issues">{audit.issues.map((i, k) => <li key={k} className={i.level}>{i.message}</li>)}{!audit.issues.length ? <li className="tip">Nothing to fix.</li> : null}</ul>
        </div>
        {(["Ar", "En"] as const).map((L) => (
          <div key={L} className="grid gap-1.5">
            <span className="counter">Google preview ({L === "Ar" ? "Arabic" : "English"})</span>
            <div className="serp" dir={L === "Ar" ? "rtl" : "ltr"}>
              <span className="url" dir="ltr">{host} › {L.toLowerCase()}{path === "/" ? "" : path.replace(/\//g, " › ")}</span>
              <span className="t">{(v[`metaTitle${L}`] || (L === "Ar" ? fallbackTitle.ar : fallbackTitle.en)).slice(0, 62)}{(v[`metaTitle${L}`] || "").length > 62 ? "…" : ""}</span>
              <span className="d">{(v[`metaDesc${L}`] || "Google will pick text from the page.").slice(0, 160)}{v[`metaDesc${L}`].length > 160 ? "…" : ""}</span>
            </div>
          </div>
        ))}
        <div className="grid gap-1.5">
          <span className="counter">LinkedIn / WhatsApp / Facebook preview</span>
          <div className="social">
            <div className="img" style={image ? { backgroundImage: `url(${image})` } : undefined}>{image ? null : "No image"}</div>
            <div className="meta"><small>{host}</small><b>{v.metaTitleEn || fallbackTitle.en}</b><span>{v.metaDescEn.slice(0, 110)}</span></div>
          </div>
        </div>
      </aside>
    </div>
  );
}
