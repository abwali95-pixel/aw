import { db } from "@/lib/db";
import { COPY_DEFAULTS, COPY_GROUPS } from "@/lib/content/copy-defaults";
import { CopyEditor } from "@/components/admin/copy-editor";

export default async function TextPage() {
  const overrides = new Map((await db.copyEntry.findMany()).map((r) => [r.key, r]));
  const entries = COPY_DEFAULTS.map(([key, ar, en]) => {
    const o = overrides.get(key);
    return { key, group: key.split(".")[0], ar: o?.ar ?? ar, en: o?.en ?? en, defaultAr: ar, defaultEn: en, edited: Boolean(o) };
  });
  return (
    <>
      <div className="admin-top"><div className="grid gap-1"><h1>Text & labels</h1><p>Every fixed piece of text on the public site: headings, paragraphs, buttons, form labels, messages.</p></div></div>
      <CopyEditor entries={entries} groups={Object.entries(COPY_GROUPS).map(([key, v]) => ({ key, label: v.en }))} />
    </>
  );
}
