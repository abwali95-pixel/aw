"use client";
import { useState } from "react";

type Labels = Record<"target" | "deal" | "l2m" | "m2p" | "win" | "cycle" | "uplift" | "needed" | "deals" | "proposals" | "meetings" | "leads" | "open" | "lift", string>;

const FIELDS = [
  { key: "target", min: 5000, max: 500000, step: 5000, unit: "$" },
  { key: "deal", min: 500, max: 100000, step: 500, unit: "$" },
  { key: "l2m", min: 1, max: 100, step: 1, unit: "%" },
  { key: "m2p", min: 1, max: 100, step: 1, unit: "%" },
  { key: "win", min: 1, max: 100, step: 1, unit: "%" },
  { key: "cycle", min: 5, max: 365, step: 5, unit: "" },
  { key: "uplift", min: 0, max: 30, step: 1, unit: "%" },
] as const;

const fmt = (n: number) => Math.round(n).toLocaleString("en-US");
const up = (n: number) => fmt(Math.ceil(n - 1e-9));

/** B2B pipeline and ROI calculator: works backwards from a revenue target through each funnel stage. */
export function PipelineCalculator({ labels }: { labels: Labels }) {
  const [v, setV] = useState({ target: 80000, deal: 8000, l2m: 20, m2p: 50, win: 25, cycle: 60, uplift: 5 });
  const deals = v.target / v.deal;
  const proposals = deals / (v.win / 100);
  const meetings = proposals / (v.m2p / 100);
  const leads = meetings / (v.l2m / 100);
  const newWin = Math.min(100, v.win + v.uplift);
  const lift = v.target * (newWin / v.win - 1);
  const openPipeline = (v.target / (v.win / 100)) * (v.cycle / 30);
  const floors = [
    { n: deals, label: labels.deals, width: "18%", rows: 1, cells: 3 },
    { n: proposals, label: labels.proposals, width: "34%", rows: 2, cells: 8 },
    { n: meetings, label: labels.meetings, width: "52%", rows: 2, cells: 16 },
    { n: leads, label: labels.leads, width: "72%", rows: 3, cells: 30 },
  ];

  return (
    <div className="grid-2">
      <div className="card">
        {FIELDS.map((f) => (
          <label key={f.key} className="field" htmlFor={`calc-${f.key}`}>
            <span className="flex justify-between gap-3"><span>{labels[f.key]}</span>
              <output dir="ltr" htmlFor={`calc-${f.key}`}>{f.unit === "$" ? `$${fmt(v[f.key])}` : `${fmt(v[f.key])}${f.unit}`}</output></span>
            <input id={`calc-${f.key}`} type="range" min={f.min} max={f.max} step={f.step} value={v[f.key]}
              onChange={(e) => setV((s) => ({ ...s, [f.key]: Number(e.target.value) }))} style={{ accentColor: "var(--brand)" }} />
          </label>
        ))}
      </div>
      <div className="grid content-start gap-4" aria-live="polite">
        <div className="tower">
          {floors.map((f, k) => (
            <div key={f.label} className="fl">
              <div><b dir="ltr">{up(f.n)}</b>{f.label}</div>
              <div className="wins" aria-hidden="true" style={{ width: f.width, gridTemplate: `repeat(${f.rows}, 1fr) / repeat(${Math.ceil(f.cells / f.rows)}, 1fr)` }}>
                {Array.from({ length: f.cells }, (_, j) => <i key={j} className={(j * 7) % f.cells < Math.max(1, f.cells / (k + 2)) ? "on" : undefined} />)}
              </div>
            </div>
          ))}
        </div>
        <p className="mut text-sm">{labels.needed}</p>
        <div className="kpi">
          <div><b dir="ltr">${fmt(openPipeline)}</b><span className="text-sm">{labels.open}</span></div>
          <div><b dir="ltr">${fmt(lift)}</b><span className="text-sm">{labels.lift} ({newWin}%)</span></div>
        </div>
      </div>
    </div>
  );
}
