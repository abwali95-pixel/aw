import Link from "next/link";
import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import { SubmissionRow } from "@/components/admin/submission-row";

const LEVELS = ["Foundations", "Intermediate", "Pro", "Executive"];

export default async function Submissions({ searchParams }: { searchParams: Promise<{ assessment?: string; tier?: string; min?: string; top?: string }> }) {
  const sp = await searchParams;
  const where: Prisma.AssessmentSubmissionWhereInput = {
    ...(sp.assessment ? { assessmentId: sp.assessment } : {}),
    ...(sp.tier ? { assignedTier: Number(sp.tier) } : {}),
    ...(sp.min ? { totalScore: { gte: Number(sp.min) || 0 } } : {}),
    ...(sp.top === "1" ? { isTopPerformer: true } : {}),
  };
  const [subs, assessments] = await Promise.all([
    db.assessmentSubmission.findMany({ where, orderBy: { createdAt: "desc" }, take: 500, include: { assessment: { select: { titleEn: true } } } }),
    db.assessment.findMany({ where: { deletedAt: null }, select: { id: true, titleEn: true } }),
  ]);
  const qs = new URLSearchParams(Object.entries(sp).filter(([, v]) => v) as [string, string][]).toString();

  return (
    <>
      <div className="admin-top">
        <div className="grid gap-1"><h1>Talent vault</h1><p>Every assessment submission. Top-performer flags and notes are private and never shown on the site.</p></div>
        <a href={`/api/admin/export/submissions?${qs}`} className="btn btn-primary">Export these to CSV</a>
      </div>
      <form className="panel inline" method="get">
        <label className="field" htmlFor="f-a">Assessment<select id="f-a" name="assessment" className="input" defaultValue={sp.assessment ?? ""}><option value="">All</option>{assessments.map((a) => <option key={a.id} value={a.id}>{a.titleEn}</option>)}</select></label>
        <label className="field" htmlFor="f-t">Level<select id="f-t" name="tier" className="input" defaultValue={sp.tier ?? ""}><option value="">All</option>{LEVELS.map((l, k) => <option key={l} value={k}>{l}</option>)}</select></label>
        <label className="field" htmlFor="f-m">Minimum score<input id="f-m" name="min" type="number" className="input" style={{ width: 120 }} defaultValue={sp.min ?? ""} /></label>
        <label className="field ck inline" htmlFor="f-top"><input id="f-top" name="top" value="1" type="checkbox" defaultChecked={sp.top === "1"} style={{ width: 20, height: 20 }} /> Top performers only</label>
        <button className="btn">Filter</button><Link href="/admin/assessments/submissions" className="btn btn-ghost">Clear</Link>
      </form>
      <section className="panel">
        <span className="counter">{subs.length} submission{subs.length === 1 ? "" : "s"}</span>
        <div className="table-wrap">
          <table className="tbl">
            <thead><tr><th>Date</th><th>Person</th><th>Score</th><th>Level</th><th>Top</th><th>Private notes</th></tr></thead>
            <tbody>{subs.map((s) => (
              <SubmissionRow key={s.id} s={{ id: s.id, date: s.createdAt.toLocaleDateString("en-GB"), name: s.fullName, email: s.email, phone: s.phone, company: s.company, years: s.yearsExperience, assessment: s.assessment.titleEn, score: s.totalScore, max: s.maxScore, level: LEVELS[s.assignedTier] ?? String(s.assignedTier), top: s.isTopPerformer, notes: s.adminNotes ?? "" }} />
            ))}</tbody>
          </table>
          {!subs.length ? <p className="mut p-3">No submissions match.</p> : null}
        </div>
      </section>
    </>
  );
}
