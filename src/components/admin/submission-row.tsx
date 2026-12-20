"use client";
import { useState, useTransition } from "react";
import { updateSubmission } from "@/app/(admin)/admin/_actions/records";

type S = { id: string; date: string; name: string; email: string; phone: string | null; company: string | null; years: number; assessment: string; score: number; max: number; level: string; top: boolean; notes: string };

export function SubmissionRow({ s }: { s: S }) {
  const [top, setTop] = useState(s.top);
  const [notes, setNotes] = useState(s.notes);
  const [saved, setSaved] = useState(s.notes);
  const [pending, start] = useTransition();
  return (
    <tr>
      <td className="whitespace-nowrap">{s.date}</td>
      <td><b>{s.name}</b><br /><a className="link text-sm" href={`mailto:${s.email}`}>{s.email}</a>{s.phone ? <span className="mut text-sm"> · {s.phone}</span> : null}<br /><span className="mut text-sm">{[s.company, `${s.years} yrs`, s.assessment].filter(Boolean).join(" · ")}</span></td>
      <td className="whitespace-nowrap"><b>{s.score}</b><span className="mut"> / {s.max}</span></td>
      <td>{s.level}</td>
      <td><input type="checkbox" aria-label={`Top performer: ${s.name}`} checked={top} disabled={pending} style={{ width: 20, height: 20, accentColor: "var(--brand)" }}
        onChange={(e) => { const v = e.target.checked; setTop(v); start(() => updateSubmission(s.id, { isTopPerformer: v })); }} /></td>
      <td style={{ minWidth: 220 }}>
        <textarea className="input" rows={2} aria-label={`Notes on ${s.name}`} value={notes} onChange={(e) => setNotes(e.target.value)}
          onBlur={() => { if (notes !== saved) { setSaved(notes); start(() => updateSubmission(s.id, { adminNotes: notes })); } }} />
      </td>
    </tr>
  );
}
