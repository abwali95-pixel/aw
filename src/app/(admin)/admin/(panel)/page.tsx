import Link from "next/link";
import { db } from "@/lib/db";
import { getReport, resolveRange } from "@/lib/analytics-report";
import { getSeoReport } from "@/lib/seo-report";
import { TrafficChart } from "@/components/admin/traffic-chart";
import { Delta, Stat } from "@/components/admin/analytics-bits";
import { ScoreBadge } from "@/components/admin/seo-editor";

const LEVELS = ["Foundations", "Intermediate", "Pro", "Executive"];

export default async function Dashboard() {
  const range = resolveRange("30d");
  const [r, inbox, subs, invoices, seo, settings] = await Promise.all([
    getReport(range),
    db.contactInquiry.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
    db.assessmentSubmission.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
    db.invoiceRequest.findMany({ where: { status: { in: ["PENDING", "INVOICED"] } }, orderBy: { createdAt: "desc" }, take: 5, include: { item: true } }),
    getSeoReport(),
    db.siteSettings.findUniqueOrThrow({ where: { id: "site" } }),
  ]);
  const c = r.current, p = r.previous;
  const todo = [
    !settings.photoUrl && { href: "/admin/profile", text: "Add your portrait photo" },
    !settings.activeCvUrl && { href: "/admin/profile", text: "Upload your CV (PDF)" },
    !settings.googleVerification && { href: "/admin/seo/global", text: "Verify the site in Google Search Console" },
    seo.average < 80 && { href: "/admin/seo", text: `Raise the SEO score (now ${seo.average})` },
  ].filter(Boolean) as { href: string; text: string }[];

  return (
    <>
      <div className="admin-top"><div className="grid gap-1"><h1>Dashboard</h1><p>The last 30 days at a glance.</p></div><Link href="/admin/analytics" className="btn">Full analytics</Link></div>
      {todo.length ? (
        <section className="panel" style={{ borderColor: "var(--brand)" }}>
          <h2>To do</h2>
          <div className="inline">{todo.map((t) => <Link key={t.text} href={t.href} className="btn btn-sm">{t.text}</Link>)}</div>
        </section>
      ) : null}
      <div className="stats">
        <Stat label="Visitors" value={c.visitors.toLocaleString("en-US")} delta={<Delta now={c.visitors} before={p.visitors} />} />
        <Stat label="Page views" value={c.views.toLocaleString("en-US")} delta={<Delta now={c.views} before={p.views} />} />
        <Stat label="CV downloads" value={String(c.cv)} delta={<Delta now={c.cv} before={p.cv} />} />
        <Stat label="Template downloads" value={String(c.templates)} delta={<Delta now={c.templates} before={p.templates} />} />
        <Stat label="Assessment completion" value={`${Math.round(c.completionRate * 100)}%`} delta={<Delta now={c.completionRate} before={p.completionRate} percent />} />
        <Stat label="Invoice requests" value={String(c.invoices)} delta={<Delta now={c.invoices} before={p.invoices} />} />
      </div>
      <section className="panel"><h2>Traffic</h2><TrafficChart data={r.series} bucket={r.bucket} height={220} /></section>
      <div className="grid gap-5 xl:grid-cols-3">
        <section className="panel">
          <div className="panel-title"><h2>Latest messages</h2><Link href="/admin/inbox" className="link text-sm">Inbox</Link></div>
          {inbox.map((m) => <div key={m.id} className="grid gap-0.5"><b>{m.fullName} {m.isRead ? null : <span className="badge-soft badge-red">new</span>}</b><span className="mut text-sm truncate" dir="auto">{m.message}</span></div>)}
          {!inbox.length ? <p className="mut text-sm">No messages yet.</p> : null}
        </section>
        <section className="panel">
          <div className="panel-title"><h2>Latest assessments</h2><Link href="/admin/assessments/submissions" className="link text-sm">Talent vault</Link></div>
          {subs.map((s) => <div key={s.id} className="inline" style={{ justifyContent: "space-between" }}><span><b>{s.fullName}</b> <span className="mut text-sm">{LEVELS[s.assignedTier]}</span></span><span>{s.isTopPerformer ? <span className="badge-soft badge-red">top</span> : null} {s.totalScore}/{s.maxScore}</span></div>)}
          {!subs.length ? <p className="mut text-sm">No submissions yet.</p> : null}
        </section>
        <section className="panel">
          <div className="panel-title"><h2>Open invoice requests</h2><Link href="/admin/hub" className="link text-sm">Invoices</Link></div>
          {invoices.map((i) => <div key={i.id} className="grid gap-0.5"><b>{i.fullName}</b><span className="mut text-sm">{i.item.titleEn} · {i.status.toLowerCase()}</span></div>)}
          {!invoices.length ? <p className="mut text-sm">Nothing waiting.</p> : null}
        </section>
      </div>
      <section className="panel">
        <div className="panel-title"><div className="inline"><ScoreBadge score={seo.average} /><h2>SEO health</h2></div><Link href="/admin/seo" className="link text-sm">SEO center</Link></div>
        <ul className="issues">{seo.rows.flatMap((row) => row.audit.issues.filter((i) => i.level !== "tip").slice(0, 1).map((i) => <li key={row.key} className={i.level}><b>{row.label}:</b>&nbsp;{i.message}</li>)).slice(0, 6)}</ul>
      </section>
    </>
  );
}
