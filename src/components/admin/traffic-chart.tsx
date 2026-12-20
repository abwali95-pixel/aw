"use client";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, type TooltipContentProps } from "recharts";

type Point = { t: string; views: number; visitors: number };

function label(t: string, bucket: string) {
  const d = new Date(t);
  return bucket === "hour" ? d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) : d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

function Tip({ active, payload, label: l, bucket }: TooltipContentProps<number, string> & { bucket: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tip">
      <b>{label(String(l), bucket)}{bucket === "week" ? " (week)" : ""}</b>
      {payload.map((p) => <div key={String(p.dataKey)}><i style={{ display: "inline-block", width: 10, height: 3, background: p.color, marginInlineEnd: 6, verticalAlign: "middle" }} />{p.dataKey === "views" ? "Page views" : "Visitors"}: <b>{p.value}</b></div>)}
    </div>
  );
}

/** Page views and visitors over time: one axis, two series, crosshair tooltip. */
export function TrafficChart({ data, bucket, height = 280 }: { data: Point[]; bucket: string; height?: number }) {
  if (!data.length) return <p className="mut">No visits recorded in this period yet.</p>;
  return (
    <div className="grid gap-2">
      <div className="legend"><span><i style={{ background: "var(--c1)" }} />Page views</span><span><i style={{ background: "var(--c2)" }} />Visitors</span></div>
      <div style={{ width: "100%", height }} role="img" aria-label={`Page views and visitors per ${bucket}`}>
        <ResponsiveContainer>
          <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
            <defs>
              <linearGradient id="gv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--c1)" stopOpacity={0.22} /><stop offset="1" stopColor="var(--c1)" stopOpacity={0} /></linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="var(--line)" />
            <XAxis dataKey="t" tickFormatter={(t: string) => label(t, bucket)} tick={{ fill: "var(--mut)", fontSize: 12 }} axisLine={{ stroke: "var(--line)" }} tickLine={false} minTickGap={24} />
            <YAxis allowDecimals={false} tick={{ fill: "var(--mut)", fontSize: 12 }} axisLine={false} tickLine={false} width={44} />
            <Tooltip content={(p) => <Tip {...(p as TooltipContentProps<number, string>)} bucket={bucket} />} cursor={{ stroke: "var(--mut)", strokeDasharray: "3 3" }} />
            <Area type="monotone" dataKey="views" stroke="var(--c1)" strokeWidth={2} fill="url(#gv)" dot={false} activeDot={{ r: 4 }} />
            <Area type="monotone" dataKey="visitors" stroke="var(--c2)" strokeWidth={2} fill="transparent" dot={false} activeDot={{ r: 4 }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
