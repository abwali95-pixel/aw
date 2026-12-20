import Link from "next/link";
import { db } from "@/lib/db";
import { getSeoReport } from "@/lib/seo-report";
import { ScoreBadge } from "@/components/admin/seo-editor";

export default async function SeoCenter() {
  const [{ rows, average }, s, redirects] = await Promise.all([
    getSeoReport(), db.siteSettings.findUniqueOrThrow({ where: { id: "site" } }), db.redirect.count(),
  ]);
  const errors = rows.reduce((n, r) => n + r.audit.issues.filter((i) => i.level === "error").length, 0);
  const warnings = rows.reduce((n, r) => n + r.audit.issues.filter((i) => i.level === "warning").length, 0);
  const checks = [
    { ok: Boolean(s.googleVerification), label: "Google Search Console verified", fix: "Add the verification code in Global SEO." },
    { ok: Boolean(s.bingVerification), label: "Bing Webmaster Tools verified", fix: "Add the Bing code in Global SEO." },
    { ok: Boolean(s.defaultDescAr && s.defaultDescEn), label: "Default description in both languages", fix: "Set it in Global SEO." },
    { ok: true, label: "Sitemap with Arabic and English alternates", fix: "" },
    { ok: true, label: "hreflang links (ar, en, x-default) on every page", fix: "" },
    { ok: Boolean(s.globalJsonLd), label: "Person structured data on every page", fix: "Add it in Global SEO." },
    { ok: Boolean(s.ga4MeasurementId) || s.firstPartyAnalytics, label: "Analytics running", fix: "Turn on analytics in Settings." },
  ];
  return (
    <>
      <div className="admin-top">
        <div className="grid gap-1"><h1>SEO center</h1><p>Search titles, descriptions, sharing, indexing, structured data, redirects and the sitemap for every page and article.</p></div>
        <div className="inline"><Link href="/admin/seo/global" className="btn">Global SEO</Link><Link href="/admin/content/redirects" className="btn">Redirects ({redirects})</Link></div>
      </div>
      <div className="stats">
        <div className="stat"><div className="inline"><ScoreBadge score={average} /><span>average score across {rows.length} pages and articles</span></div></div>
        <div className="stat"><b style={{ color: errors ? "var(--rt)" : undefined }}>{errors}</b><span>errors to fix</span></div>
        <div className="stat"><b>{warnings}</b><span>warnings</span></div>
        <div className="stat"><b dir="ltr"><a className="link" href="/sitemap.xml" target="_blank" rel="noopener">sitemap.xml</a></b><span><a className="link" href="/robots.txt" target="_blank" rel="noopener">robots.txt</a></span></div>
      </div>
      <section className="panel">
        <h2>Site health</h2>
        <ul className="issues">{checks.map((c) => <li key={c.label} className={c.ok ? "tip" : "warning"}>{c.ok ? "✓ " : ""}{c.label}{c.ok ? "" : `. ${c.fix}`}</li>)}</ul>
      </section>
      <section className="panel">
        <h2>Pages and articles</h2>
        <div className="table-wrap">
          <table className="tbl">
            <thead><tr><th>Score</th><th>Page</th><th>Most important issue</th><th>Index</th><th /></tr></thead>
            <tbody>{rows.map((r) => (
              <tr key={r.key}>
                <td><ScoreBadge score={r.audit.score} /></td>
                <td><b>{r.label}</b><br /><span className="mut text-sm" dir="ltr">{r.path}</span>{r.kind === "post" ? <span className="badge-soft ms-2">article</span> : null}</td>
                <td className="text-sm" style={{ maxWidth: 420 }}>{r.audit.issues[0]?.message ?? "Nothing to fix."}{r.audit.issues.length > 1 ? <span className="mut"> (+{r.audit.issues.length - 1} more)</span> : null}</td>
                <td>{r.seo?.noIndex ? <span className="badge-soft badge-red">noindex</span> : <span className="badge-soft badge-green">indexed</span>}</td>
                <td><Link href={r.editHref} className="btn btn-sm">Edit</Link></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </section>
    </>
  );
}
