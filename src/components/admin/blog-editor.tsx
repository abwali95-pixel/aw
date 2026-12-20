"use client";
/* eslint-disable @next/next/no-img-element -- uploaded images can live on any storage host */
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ActionForm } from "@/components/admin/form";
import type { ActionState } from "@/lib/admin";

type Values = {
  slug: string; titleAr: string; titleEn: string; excerptAr: string; excerptEn: string; contentAr: string; contentEn: string;
  categoryAr: string; categoryEn: string; coverImage: string | null; coverAltAr: string; coverAltEn: string; status: string; publishedAt: string;
};

/** Bilingual Markdown editor with a live preview of the selected language. */
export function BlogEditor({ action, initial }: { action: (prev: ActionState, form: FormData) => Promise<ActionState>; initial: Values }) {
  const [v, setV] = useState(initial);
  const [lang, setLang] = useState<"Ar" | "En">("Ar");
  const on = (k: keyof Values) => (e: { target: { value: string } }) => setV((s) => ({ ...s, [k]: e.target.value }));
  const words = (v[`content${lang}`] || "").trim().split(/\s+/).filter(Boolean).length;

  return (
    <ActionForm action={action}>
      <div className="panel">
        <div className="bi">
          <label className="field" htmlFor="slug">Link name (slug)<input id="slug" name="slug" className="input" dir="ltr" value={v.slug} onChange={on("slug")} required /><span className="counter" dir="ltr">/ar/blog/{v.slug} · /en/blog/{v.slug}</span></label>
          <div className="bi">
            <label className="field" htmlFor="status">Status
              <select id="status" name="status" className="input" value={v.status} onChange={on("status")}>
                <option value="draft">Draft</option><option value="published">Published</option><option value="scheduled">Scheduled</option>
              </select>
            </label>
            <label className="field" htmlFor="publishedAt">Publish date (UTC)<input id="publishedAt" name="publishedAt" type="datetime-local" className="input" value={v.publishedAt} onChange={on("publishedAt")} /></label>
          </div>
        </div>
        <span className="counter">A published or scheduled article appears on the site from its publish date.</span>
      </div>
      <div className="panel">
        <div className="bi">
          {(["Ar", "En"] as const).map((L) => (
            <div key={L} className="grid gap-3" dir={L === "Ar" ? "rtl" : "ltr"}>
              <label className="field" htmlFor={`title${L}`}>{L === "Ar" ? "العنوان" : "Title"}<input id={`title${L}`} name={`title${L}`} className="input" value={v[`title${L}`]} onChange={on(`title${L}`)} required /></label>
              <label className="field" htmlFor={`excerpt${L}`}>{L === "Ar" ? "المقتطف" : "Excerpt"}<textarea id={`excerpt${L}`} name={`excerpt${L}`} className="input" rows={2} value={v[`excerpt${L}`]} onChange={on(`excerpt${L}`)} /></label>
              <label className="field" htmlFor={`category${L}`}>{L === "Ar" ? "التصنيف" : "Category"}<input id={`category${L}`} name={`category${L}`} className="input" value={v[`category${L}`]} onChange={on(`category${L}`)} /></label>
            </div>
          ))}
        </div>
      </div>
      <div className="panel">
        <div className="panel-title">
          <div className="inline">
            <button type="button" className="btn btn-sm" aria-pressed={lang === "Ar"} onClick={() => setLang("Ar")}>العربية</button>
            <button type="button" className="btn btn-sm" aria-pressed={lang === "En"} onClick={() => setLang("En")}>English</button>
          </div>
          <span className="counter">{words} words · about {Math.max(1, Math.round(words / 200))} min read · Markdown: ## heading, **bold**, - list, [link](https://…)</span>
        </div>
        <div className="grid gap-4 xl:grid-cols-2">
          {(["Ar", "En"] as const).map((L) => (
            <textarea key={L} name={`content${L}`} aria-label={L === "Ar" ? "Arabic text" : "English text"} className="input font-mono text-sm" dir={L === "Ar" ? "rtl" : "ltr"} rows={24}
              value={v[`content${L}`]} onChange={on(`content${L}`)} hidden={lang !== L} />
          ))}
          <div className="prose-post card" dir={lang === "Ar" ? "rtl" : "ltr"} style={{ maxHeight: 560, overflow: "auto", fontSize: 16 }}>
            <h2 style={{ marginTop: 0 }}>{v[`title${lang}`]}</h2>
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{v[`content${lang}`] || "_Nothing written yet._"}</ReactMarkdown>
          </div>
        </div>
      </div>
      <div className="panel">
        <h2>Cover image</h2>
        <div className="inline items-start">
          {v.coverImage ? <img src={v.coverImage} alt="" style={{ width: 200, aspectRatio: "16/8", objectFit: "cover", borderRadius: 12 }} /> : <span className="counter">No cover: the site draws a bar pattern instead.</span>}
          <div className="grid grow gap-3">
            <label className="field" htmlFor="coverFile">Upload a cover (16:8 works best)<input id="coverFile" name="coverFile" type="file" accept="image/*" className="input" /></label>
            {v.coverImage ? <label className="field ck inline" htmlFor="removeCover"><input id="removeCover" name="removeCover" type="checkbox" style={{ width: 20, height: 20 }} /> Remove the current cover</label> : null}
          </div>
        </div>
        <div className="bi">
          <label className="field" htmlFor="coverAltAr">وصف الصورة<input id="coverAltAr" name="coverAltAr" className="input" dir="rtl" value={v.coverAltAr} onChange={on("coverAltAr")} /></label>
          <label className="field" htmlFor="coverAltEn">Image description (alt text)<input id="coverAltEn" name="coverAltEn" className="input" value={v.coverAltEn} onChange={on("coverAltEn")} /></label>
        </div>
      </div>
    </ActionForm>
  );
}
