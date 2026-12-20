"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { recordEvent } from "@/lib/analytics";
import { parseThresholds, scoreAssessment } from "@/lib/assessment";
import { isLocale } from "@/lib/i18n";

export type FormState = { ok: boolean; error?: string } | null;

const text = (max: number) => z.string().trim().min(1).max(max);
const optional = (max: number) => z.string().trim().max(max).optional().transform((v) => v || null);

const inquirySchema = z.object({
  category: z.string().trim().min(1).max(40),
  fullName: text(120),
  email: z.string().trim().email().max(200),
  phone: optional(40),
  organization: optional(160),
  message: text(4000),
  locale: z.string().optional(),
  website: z.string().max(0).optional(), // honeypot: must stay empty
});

export async function submitInquiry(_prev: FormState, form: FormData): Promise<FormState> {
  const parsed = inquirySchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { ok: false, error: "invalid" };
  const { website, locale, ...data } = parsed.data;
  const lang = isLocale(locale) ? locale : "ar";
  try {
    await db.contactInquiry.create({ data: { ...data, locale: lang } });
  } catch {
    return { ok: false, error: "server" };
  }
  await recordEvent({ type: "CONTACT_SUBMIT", path: `/${lang}/contact`, locale: lang, label: data.category }, await headers());
  return { ok: true };
}

const invoiceSchema = z.object({
  itemId: text(40),
  fullName: text(120),
  companyName: text(160),
  email: z.string().trim().email().max(200),
  whatsapp: text(40),
  notes: optional(2000),
  locale: z.string().optional(),
  website: z.string().max(0).optional(),
});

export async function submitInvoiceRequest(_prev: FormState, form: FormData): Promise<FormState> {
  const parsed = invoiceSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { ok: false, error: "invalid" };
  const { website, locale, ...data } = parsed.data;
  const lang = isLocale(locale) ? locale : "ar";
  try {
    const item = await db.dataHubItem.findFirst({ where: { id: data.itemId, isPublished: true, deletedAt: null } });
    if (!item) return { ok: false, error: "invalid" };
    await db.invoiceRequest.create({ data });
  } catch {
    return { ok: false, error: "server" };
  }
  await recordEvent({ type: "INVOICE_REQUEST", path: `/${lang}/hub`, locale: lang, label: data.itemId }, await headers());
  return { ok: true };
}

const assessmentSchema = z.object({
  assessmentId: text(40),
  locale: z.string(),
  fullName: text(120),
  email: z.string().trim().email().max(200),
  phone: optional(40),
  company: optional(160),
  yearsExperience: z.coerce.number().int().min(0).max(60),
  answers: z.string().max(20000),
});

export async function submitAssessment(_prev: FormState, form: FormData): Promise<FormState> {
  const parsed = assessmentSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { ok: false, error: "invalid" };
  const { assessmentId, answers: rawAnswers, locale, ...person } = parsed.data;
  const lang = isLocale(locale) ? locale : "ar";
  let answers: Record<string, string>;
  try {
    answers = z.record(z.string(), z.string()).parse(JSON.parse(rawAnswers));
  } catch {
    return { ok: false, error: "invalid" };
  }

  const assessment = await db.assessment.findFirst({
    where: { id: assessmentId, isActive: true, deletedAt: null },
    include: { questions: { include: { options: true } } },
  });
  if (!assessment) return { ok: false, error: "invalid" };
  if (assessment.questions.some((q) => !q.options.some((o) => o.id === answers[q.id]))) return { ok: false, error: "incomplete" };

  const result = scoreAssessment(assessment.questions, answers, parseThresholds(assessment.tierThresholds));
  const submission = await db.assessmentSubmission.create({
    data: {
      ...person,
      assessmentId,
      locale: lang,
      answers,
      categoryScores: result.categories,
      totalScore: result.total,
      maxScore: result.max,
      assignedTier: result.tier,
      isTopPerformer: result.isTopPerformer,
    },
  });
  await recordEvent({ type: "ASSESSMENT_COMPLETE", path: `/${lang}/assessment/${assessment.slug}`, locale: lang, label: assessment.slug }, await headers());
  redirect(`/${lang}/assessment/${assessment.slug}/result/${submission.id}`);
}
