import Link from "next/link";
import { db } from "@/lib/db";
import { archiveAssessment, createAssessment, duplicateAssessment, setAssessmentActive } from "../../_actions/records";
import { ConfirmButton } from "@/components/admin/confirm-button";

export default async function AssessmentsAdmin() {
  const list = await db.assessment.findMany({
    where: { deletedAt: null }, orderBy: { createdAt: "asc" },
    include: { _count: { select: { questions: true, submissions: true } } },
  });
  return (
    <>
      <div className="admin-top">
        <div className="grid gap-1"><h1>Assessments</h1><p>Build as many assessments as you like. When only one is open, the Assessment page goes straight to it.</p></div>
        <form action={createAssessment}><button className="btn btn-primary">New assessment</button></form>
      </div>
      <div className="grid gap-3">
        {list.map((a) => (
          <article key={a.id} className="panel">
            <div className="panel-title">
              <div className="grid gap-1"><div className="inline"><h2>{a.titleEn}</h2><span className={`badge-soft ${a.isActive ? "badge-green" : ""}`}>{a.isActive ? "open" : "closed"}</span></div>
                <span className="counter" dir="ltr">/assessment/{a.slug} · {a._count.questions} questions · {a._count.submissions} submissions</span></div>
              <div className="inline">
                <Link href={`/admin/assessments/${a.id}`} className="btn btn-sm">Edit questions</Link>
                <Link href={`/admin/assessments/submissions?assessment=${a.id}`} className="btn btn-sm">Submissions</Link>
                <form action={setAssessmentActive.bind(null, a.id, !a.isActive)}><button className="btn btn-sm">{a.isActive ? "Close" : "Open"}</button></form>
                <form action={duplicateAssessment.bind(null, a.id)}><button className="btn btn-sm">Duplicate</button></form>
                <ConfirmButton action={archiveAssessment.bind(null, a.id)} label="Archive" confirmText="Archive this assessment? Its submissions stay in the talent vault." />
              </div>
            </div>
          </article>
        ))}
        {!list.length ? <p className="mut">No assessments yet.</p> : null}
      </div>
    </>
  );
}
