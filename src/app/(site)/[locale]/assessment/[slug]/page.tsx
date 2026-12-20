import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AssessmentRunner } from "@/components/site/assessment-runner";
import { getAssessment, getT } from "@/lib/content";
import { isLocale, pick } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const a = await getAssessment(slug);
  return buildMetadata({ locale, path: `/assessment/${slug}`, title: a ? pick(a, "title", locale) : undefined, description: a ? pick(a, "description", locale) : undefined });
}

export default async function AssessmentPage({ params }: Props) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const [t, a] = await Promise.all([getT(locale), getAssessment(slug)]);
  if (!a || !a.questions.length) notFound();

  return (
    <section className="band">
      <AssessmentRunner
        assessmentId={a.id}
        slug={a.slug}
        locale={locale}
        questions={a.questions.map((q) => ({
          id: q.id, text: pick(q, "text", locale), category: t(`assessment.cat${q.category}`),
          options: q.options.map((o) => ({ id: o.id, text: pick(o, "text", locale) })),
        }))}
        labels={{
          title: pick(a, "title", locale), description: pick(a, "description", locale), consent: t("assessment.consent"),
          begin: t("assessment.beginQuestions"), fullName: t("forms.fullName"), email: t("forms.email"), phone: t("forms.phone"),
          company: t("forms.companyOptional"), years: t("forms.years"), question: t("assessment.question"), of: t("assessment.of"),
          back: t("assessment.back"), next: t("assessment.next"), submit: t("assessment.submit"), answerAll: t("assessment.answerAll"),
          error: t("forms.error"), sending: t("forms.sending"),
        }}
      />
    </section>
  );
}
