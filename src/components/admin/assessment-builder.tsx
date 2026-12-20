"use client";
import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { ActionForm } from "@/components/admin/form";
import type { ActionState } from "@/lib/admin";

type Option = { id?: string; textAr: string; textEn: string; points: number };
type Question = { id?: string; textAr: string; textEn: string; category: number; options: Option[] };
type State = { slug: string; titleAr: string; titleEn: string; descriptionAr: string; descriptionEn: string; isActive: boolean; thresholds: number[]; questions: Question[] };

const CATEGORIES = ["Prospecting", "Discovery and qualification", "Negotiation and closing", "Revenue management"];
const LEVELS = ["Intermediate", "Pro", "Executive"];

function move<T>(list: T[], i: number, d: -1 | 1): T[] {
  const j = i + d;
  if (j < 0 || j >= list.length) return list;
  const next = [...list];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

/** Question and option builder. Everything is saved in one go, so reordering and edits can't get out of sync. */
export function AssessmentBuilder({ action, initial }: { action: (prev: ActionState, form: FormData) => Promise<ActionState>; initial: State }) {
  const [s, setS] = useState(initial);
  const upQ = (i: number, patch: Partial<Question>) => setS((x) => ({ ...x, questions: x.questions.map((q, k) => (k === i ? { ...q, ...patch } : q)) }));
  const upO = (i: number, j: number, patch: Partial<Option>) => upQ(i, { options: s.questions[i].options.map((o, k) => (k === j ? { ...o, ...patch } : o)) });
  const max = s.questions.reduce((sum, q) => sum + Math.max(0, ...q.options.map((o) => Number(o.points) || 0)), 0);

  return (
    <ActionForm action={action} submitLabel="Save assessment">
      <input type="hidden" name="payload" value={JSON.stringify(s)} />
      <section className="panel">
        <div className="bi">
          <label className="field" htmlFor="as-slug">Link name<input id="as-slug" className="input" dir="ltr" value={s.slug} onChange={(e) => setS({ ...s, slug: e.target.value })} /></label>
          <label className="field ck inline" htmlFor="as-active"><input id="as-active" type="checkbox" checked={s.isActive} onChange={(e) => setS({ ...s, isActive: e.target.checked })} style={{ width: 20, height: 20 }} /> Open to visitors</label>
        </div>
        <div className="bi">
          <label className="field" htmlFor="as-tar">العنوان<input id="as-tar" className="input" dir="rtl" value={s.titleAr} onChange={(e) => setS({ ...s, titleAr: e.target.value })} /></label>
          <label className="field" htmlFor="as-ten">Title<input id="as-ten" className="input" value={s.titleEn} onChange={(e) => setS({ ...s, titleEn: e.target.value })} /></label>
          <label className="field" htmlFor="as-dar">الوصف<textarea id="as-dar" className="input" dir="rtl" rows={2} value={s.descriptionAr} onChange={(e) => setS({ ...s, descriptionAr: e.target.value })} /></label>
          <label className="field" htmlFor="as-den">Description<textarea id="as-den" className="input" rows={2} value={s.descriptionEn} onChange={(e) => setS({ ...s, descriptionEn: e.target.value })} /></label>
        </div>
        <div className="grid gap-2">
          <b>Level thresholds</b>
          <span className="counter">Minimum total score for each level. Below the first one = Foundations. Highest possible score now: {max}. Reaching the Executive threshold flags the person as a top performer in the talent vault.</span>
          <div className="inline">
            {LEVELS.map((label, k) => (
              <label key={label} className="field" htmlFor={`th-${k}`}>{label}
                <input id={`th-${k}`} type="number" min={0} className="input" style={{ width: 120 }} value={s.thresholds[k]} onChange={(e) => setS({ ...s, thresholds: s.thresholds.map((t, m) => (m === k ? Number(e.target.value) : t)) })} />
              </label>
            ))}
          </div>
        </div>
      </section>

      {s.questions.map((q, i) => (
        <section key={q.id ?? `new-${i}`} className="panel">
          <div className="panel-title">
            <b>Question {i + 1}</b>
            <div className="inline">
              <select className="input" style={{ minHeight: 40, width: "auto" }} aria-label="Skill area" value={q.category} onChange={(e) => upQ(i, { category: Number(e.target.value) })}>
                {CATEGORIES.map((c, k) => <option key={c} value={k}>{c}</option>)}
              </select>
              <button type="button" className="btn btn-icon btn-sm" aria-label="Move up" disabled={i === 0} onClick={() => setS({ ...s, questions: move(s.questions, i, -1) })}><ArrowUp size={16} /></button>
              <button type="button" className="btn btn-icon btn-sm" aria-label="Move down" disabled={i === s.questions.length - 1} onClick={() => setS({ ...s, questions: move(s.questions, i, 1) })}><ArrowDown size={16} /></button>
              <button type="button" className="btn btn-icon btn-sm" aria-label="Delete question" onClick={() => { if (confirm("Delete this question?")) setS({ ...s, questions: s.questions.filter((_, k) => k !== i) }); }}><Trash2 size={16} /></button>
            </div>
          </div>
          <div className="bi">
            <textarea className="input" dir="rtl" rows={2} aria-label={`Question ${i + 1} Arabic`} value={q.textAr} onChange={(e) => upQ(i, { textAr: e.target.value })} />
            <textarea className="input" rows={2} aria-label={`Question ${i + 1} English`} value={q.textEn} onChange={(e) => upQ(i, { textEn: e.target.value })} />
          </div>
          <div className="grid gap-2">
            {q.options.map((o, j) => (
              <div key={o.id ?? `o-${j}`} className="grid items-center gap-2 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_90px_auto]">
                <input className="input" dir="rtl" aria-label={`Option ${j + 1} Arabic`} value={o.textAr} onChange={(e) => upO(i, j, { textAr: e.target.value })} />
                <input className="input" aria-label={`Option ${j + 1} English`} value={o.textEn} onChange={(e) => upO(i, j, { textEn: e.target.value })} />
                <input className="input" type="number" aria-label={`Option ${j + 1} points`} value={o.points} onChange={(e) => upO(i, j, { points: Number(e.target.value) })} />
                <button type="button" className="btn btn-icon btn-sm" aria-label="Delete option" disabled={q.options.length <= 2} onClick={() => upQ(i, { options: q.options.filter((_, k) => k !== j) })}><Trash2 size={16} /></button>
              </div>
            ))}
            <div><button type="button" className="btn btn-sm" onClick={() => upQ(i, { options: [...q.options, { textAr: "", textEn: "", points: 0 }] })}><Plus size={16} /> Add option</button></div>
          </div>
        </section>
      ))}
      <div><button type="button" className="btn" onClick={() => setS({ ...s, questions: [...s.questions, { textAr: "", textEn: "", category: 0, options: [{ textAr: "", textEn: "", points: 0 }, { textAr: "", textEn: "", points: 1 }, { textAr: "", textEn: "", points: 3 }] }] })}><Plus size={16} /> Add question</button></div>
    </ActionForm>
  );
}
