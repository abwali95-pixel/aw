/** Small server-rendered analytics pieces: KPI cards with change, horizontal bars, funnel, heatmap. */

export function Delta({ now, before, invert = false, percent = false }: { now: number; before: number; invert?: boolean; percent?: boolean }) {
  if (!before && !now) return <span className="delta flat">no change</span>;
  if (!before) return <span className="delta up">new</span>;
  const change = percent ? (now - before) * 100 : ((now - before) / before) * 100;
  const good = invert ? change < 0 : change > 0;
  const cls = Math.abs(change) < 0.5 ? "flat" : good ? "up" : "down";
  return <span className={`delta ${cls}`}>{change > 0 ? "▲" : change < 0 ? "▼" : ""} {Math.abs(change).toFixed(percent ? 1 : 0)}{percent ? " pts" : "%"} vs previous period</span>;
}

export function Stat({ label, value, delta }: { label: string; value: string; delta?: React.ReactNode }) {
  return <div className="stat"><b>{value}</b><span>{label}</span>{delta}</div>;
}

export function HBars({ rows, valueKey = "visitors", unit = "visitors", dirLtr = false }: { rows: { key: string; [k: string]: string | number }[]; valueKey?: string; unit?: string; dirLtr?: boolean }) {
  const max = Math.max(1, ...rows.map((r) => Number(r[valueKey]) || 0));
  if (!rows.length) return <p className="mut text-sm">No data yet.</p>;
  return (
    <div className="hbars">
      {rows.map((r) => (
        <div key={r.key} className="r" title={`${r.key}: ${r[valueKey]} ${unit}`}>
          <div><span dir={dirLtr ? "ltr" : undefined}>{r.key}</span><b>{r[valueKey]}</b></div>
          <div className="bar"><i style={{ width: `${(Number(r[valueKey]) / max) * 100}%` }} /></div>
        </div>
      ))}
    </div>
  );
}

export function Funnel({ steps }: { steps: { label: string; value: number }[] }) {
  const top = steps[0]?.value || 0;
  return (
    <div className="funnel">
      {steps.map((s, i) => (
        <div key={s.label} style={{ width: `${top ? Math.min(100, Math.max(30, (s.value / top) * 100)) : 100}%` }}>
          <span>{s.label}</span>
          <b>{s.value}{i > 0 && steps[i - 1].value ? <span className="counter"> ({Math.round((s.value / steps[i - 1].value) * 100)}%)</span> : null}</b>
        </div>
      ))}
    </div>
  );
}

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** Page views by weekday and hour (UTC). Darker = busier. */
export function Heatmap({ cells }: { cells: { dow: number; hour: number; views: number }[] }) {
  const max = Math.max(1, ...cells.map((c) => c.views));
  const at = (d: number, h: number) => cells.find((c) => c.dow === d && c.hour === h)?.views ?? 0;
  return (
    <div className="table-wrap">
      <div className="heat" style={{ minWidth: 560 }} role="table" aria-label="Page views by day and hour, UTC">
        <span />
        {Array.from({ length: 24 }, (_, h) => <span key={h} style={{ textAlign: "center" }}>{h % 3 === 0 ? h : ""}</span>)}
        {DAYS.map((d, di) => (
          <div key={d} className="contents" role="row">
            <span>{d}</span>
            {Array.from({ length: 24 }, (_, h) => {
              const v = at(di, h);
              return <i key={h} title={`${d} ${h}:00 UTC: ${v} views`} style={{ opacity: v ? 0.15 + 0.85 * (v / max) : 0.06 }} />;
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
