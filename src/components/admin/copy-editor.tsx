"use client";
import { useMemo, useState } from "react";
import { ActionForm } from "@/components/admin/form";
import { saveCopy, resetCopy } from "@/app/(admin)/admin/_actions/site";

type Entry = { key: string; group: string; ar: string; en: string; defaultAr: string; defaultEn: string; edited: boolean };

export function CopyEditor({ entries, groups }: { entries: Entry[]; groups: { key: string; label: string }[] }) {
  const [q, setQ] = useState("");
  const [group, setGroup] = useState("all");
  const [onlyEdited, setOnlyEdited] = useState(false);
  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return entries.filter((e) => (group === "all" || e.group === group) && (!onlyEdited || e.edited) &&
      (!needle || e.key.toLowerCase().includes(needle) || e.ar.toLowerCase().includes(needle) || e.en.toLowerCase().includes(needle)));
  }, [entries, q, group, onlyEdited]);

  return (
    <div className="grid gap-4">
      <div className="panel" style={{ position: "sticky", top: 8, zIndex: 5 }}>
        <div className="inline">
          <label className="field grow" htmlFor="copy-q">Search text or key<input id="copy-q" className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. assessment, تواصل, Download" /></label>
          <label className="field" htmlFor="copy-g">Page
            <select id="copy-g" className="input" value={group} onChange={(e) => setGroup(e.target.value)}>
              <option value="all">All pages</option>
              {groups.map((g) => <option key={g.key} value={g.key}>{g.label}</option>)}
            </select>
          </label>
          <label className="field ck inline" htmlFor="copy-ed"><input id="copy-ed" type="checkbox" checked={onlyEdited} onChange={(e) => setOnlyEdited(e.target.checked)} style={{ width: 20, height: 20 }} /> Only edited</label>
        </div>
        <span className="counter">{shown.length} of {entries.length} texts. Leave a box as the original to keep the default.</span>
      </div>
      <ActionForm action={saveCopy} submitLabel={`Save ${shown.length} shown`}>
        {shown.map((e) => (
          <div key={e.key} className="panel" style={{ gap: 8 }}>
            <input type="hidden" name="key" value={e.key} />
            <div className="panel-title">
              <code className="text-xs mut">{e.key}</code>
              {e.edited ? (
                <span className="inline"><span className="badge-soft badge-green">edited</span>
                  <button type="button" className="btn btn-sm" onClick={() => { if (confirm("Reset this text to the original?")) void resetCopy(e.key); }}>Reset</button>
                </span>
              ) : null}
            </div>
            <div className="bi">
              {(["ar", "en"] as const).map((lang) => {
                const long = (lang === "ar" ? e.defaultAr : e.defaultEn).length > 90;
                const props = { id: `${e.key}__${lang}`, name: `${e.key}__${lang}`, defaultValue: e[lang], className: "input", dir: lang === "ar" ? "rtl" : "ltr", lang, "aria-label": `${e.key} ${lang === "ar" ? "Arabic" : "English"}` };
                return long ? <textarea key={lang} {...props} rows={Math.min(10, Math.ceil(e[lang].length / 80) + 1)} /> : <input key={lang} {...props} />;
              })}
            </div>
          </div>
        ))}
      </ActionForm>
    </div>
  );
}
