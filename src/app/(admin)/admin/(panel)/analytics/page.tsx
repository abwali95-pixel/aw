import Link from "next/link";
import { getReport, resolveRange } from "@/lib/analytics-report";
import { TrafficChart } from "@/components/admin/traffic-chart";
import { Delta, Funnel, HBars, Heatmap, Stat } from "@/components/admin/analytics-bits";

const PRESETS = [["1d", "24 hours"], ["7d", "7 days"], ["30d", "30 days"], ["90d", "90 days"], ["365d", "12 months"], ["all", "All time"]] as const;

const pct = (n: number) => `${Math.round(n * 100)}%`;
const secs = (n: number) => (n >= 60 ? `${Math.floor(n / 60)}m ${Math.round(n % 60)}s` : `${Math.round(n)}s`);

export default async function AnalyticsPage({ searchParams }: { searchParams: Promise<{ range?: string; from?: string; to?: string }> }) {
  const sp = await searchParams;
  const range = resolveRange(sp.range, sp.from, sp.to);
  const r = await getReport(range);
  const c = r.current, p = r.previous;
  const exportQs = new URLSearchParams({ range: range.preset, ...(range.preset === "custom" ? { from: sp.from ?? "", to: sp.to ?? "" } : {}) }).toString();

  return (
    <>
      <div className="admin-top">
        <div className="grid gap-1"><h1>Analytics</h1><p>Built-in, cookie-free visitor analytics. Bots are filtered out; visitors are counted per day without storing IP addresses.</p></div>
        <div className="inline"><span className="badge-soft badge-green">● {r.realtime.visitors} on the site now{r.realtime.topPath ? ` · ${r.realtime.topPath}` : ""}</span><a href={`/api/admin/export/analytics?${exportQs}`} className="btn btn-sm">Export CSV</a></div>
      </div>
      <div className="panel inline" style={{ justifyContent: "space-between" }}>
        <div className="inline">{PRESETS.map(([k, l]) => <Link key={k} href={`/admin/analytics?range=${k}`} className="btn btn-sm" aria-pressed={range.preset === k}>{l}</Link>)}</div>
        <form className="inline" method="get">
          <input type="hidden" name="range" value="custom" />
          <label className="field" htmlFor="from">From<input id="from" name="from" type="date" className="input" defaultValue={sp.from} required /></label>
          <label className="field" htmlFor="to">To<input id="to" name="to" type="date" className="input" defaultValue={sp.to} required /></label>
          <button className="btn btn-sm" style={{ alignSelf: "end" }}>Apply</button>
        </form>
      </div>
      <div className="stats">
        <Stat label="Visitors" value={c.visitors.toLocaleString("en-US")} delta={<Delta now={c.visitors} before={p.visitors} />} />
        <Stat label="Page views" value={c.views.toLocaleString("en-US")} delta={<Delta now={c.views} before={p.views} />} />
        <Stat label="Pages per visitor" value={c.viewsPerVisitor.toFixed(1)} delta={<Delta now={c.viewsPerVisitor} before={p.viewsPerVisitor} />} />
        <Stat label="Bounce rate (one page only)" value={pct(c.bounceRate)} delta={<Delta now={c.bounceRate} before={p.bounceRate} invert percent />} />
        <Stat label="Average time on a page" value={secs(c.avgSeconds)} delta={<Delta now={c.avgSeconds} before={p.avgSeconds} />} />
        <Stat label="CV downloads" value={String(c.cv)} delta={<Delta now={c.cv} before={p.cv} />} />
        <Stat label="Template downloads" value={String(c.templates)} delta={<Delta now={c.templates} before={p.templates} />} />
        <Stat label="Assessment completion" value={pct(c.completionRate)} delta={<Delta now={c.completionRate} before={p.completionRate} percent />} />
        <Stat label="Contact enquiries" value={String(c.contacts)} delta={<Delta now={c.contacts} before={p.contacts} />} />
        <Stat label="Invoice requests" value={String(c.invoices)} delta={<Delta now={c.invoices} before={p.invoices} />} />
      </div>
      <section className="panel"><div className="panel-title"><h2>Traffic</h2><span className="counter">per {r.bucket}</span></div><TrafficChart data={r.series} bucket={r.bucket} /></section>
      <div className="grid gap-5 xl:grid-cols-2">
        <section className="panel"><h2>Assessment funnel</h2><Funnel steps={r.funnels.assessment} /></section>
        <section className="panel"><h2>Contact funnel</h2><Funnel steps={r.funnels.contact} /></section>
      </div>
      <section className="panel">
        <h2>Top pages</h2>
        <div className="table-wrap">
          <table className="tbl">
            <thead><tr><th>Page</th><th>Views</th><th>Visitors</th><th>Avg. time</th></tr></thead>
            <tbody>{r.pages.map((x) => <tr key={x.key}><td dir="ltr">{x.key}</td><td>{x.views}</td><td>{x.visitors}</td><td>{x.avgSeconds ? secs(x.avgSeconds) : "—"}</td></tr>)}</tbody>
          </table>
          {!r.pages.length ? <p className="mut p-3">No visits yet.</p> : null}
        </div>
      </section>
      <div className="grid gap-5 xl:grid-cols-3">
        <section className="panel"><h2>Where visitors come from</h2><HBars rows={r.referrers} dirLtr /></section>
        <section className="panel"><h2>First page seen</h2><HBars rows={r.entries} dirLtr /></section>
        <section className="panel"><h2>Campaigns (UTM source / medium / name)</h2><HBars rows={r.campaigns} dirLtr /><p className="counter">Add ?utm_source=linkedin&utm_campaign=… to links you share to see them here.</p></section>
        <section className="panel"><h2>Devices</h2><HBars rows={r.devices} /></section>
        <section className="panel"><h2>Browsers</h2><HBars rows={r.browsers} /></section>
        <section className="panel"><h2>Operating systems</h2><HBars rows={r.systems} /></section>
        <section className="panel"><h2>Countries</h2><HBars rows={r.countries} /><p className="counter">Filled in on Vercel or behind Cloudflare.</p></section>
        <section className="panel"><h2>Language</h2><HBars rows={r.langs.map((l) => ({ ...l, key: l.key === "ar" ? "Arabic" : "English" }))} /></section>
        <section className="panel"><h2>Outbound clicks</h2><HBars rows={r.outbound} valueKey="clicks" unit="clicks" dirLtr /><p className="counter">WhatsApp, LinkedIn, email and other links leaving the site.</p></section>
      </div>
      <section className="panel"><h2>Busiest times (UTC)</h2><Heatmap cells={r.heat} /></section>
    </>
  );
}
