import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { parseThresholds } from "@/lib/assessment";
import { AssessmentBuilder } from "@/components/admin/assessment-builder";
import { saveAssessment } from "../../../_actions/records";

export default async function BuilderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const a = await db.assessment.findFirst({
    where: { id, deletedAt: null },
    include: { questions: { orderBy: { sortOrder: "asc" }, include: { options: { orderBy: { sortOrder: "asc" } } } } },
  });
  if (!a) notFound();
  const th = parseThresholds(a.tierThresholds);
  return (
    <>
      <div className="admin-top"><div className="grid gap-1"><Link href="/admin/assessments" className="link text-sm">← Assessments</Link><h1>{a.titleEn}</h1></div>
        {a.isActive ? <a href={`/en/assessment/${a.slug}`} className="btn" target="_blank" rel="noopener">Try it</a> : null}</div>
      <AssessmentBuilder
        action={saveAssessment.bind(null, a.id)}
        initial={{
          slug: a.slug, titleAr: a.titleAr, titleEn: a.titleEn, descriptionAr: a.descriptionAr, descriptionEn: a.descriptionEn, isActive: a.isActive,
          thresholds: [th[0] ?? 0, th[1] ?? 0, th[2] ?? 0],
          questions: a.questions.map((q) => ({ id: q.id, textAr: q.textAr, textEn: q.textEn, category: q.category, options: q.options.map((o) => ({ id: o.id, textAr: o.textAr, textEn: o.textEn, points: o.points })) })),
        }}
      />
    </>
  );
}
