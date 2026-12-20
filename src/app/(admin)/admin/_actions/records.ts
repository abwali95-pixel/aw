"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin, type ActionState } from "@/lib/admin";
import { readingTime, slugify } from "@/lib/utils";
import { storeFile, UploadError } from "@/lib/storage";
import type { InvoiceStatus, Prisma } from "@/generated/prisma/client";

/* ── Inbox ── */

export async function toggleInquiryRead(id: string, isRead: boolean): Promise<void> {
  await requireAdmin();
  await db.contactInquiry.update({ where: { id }, data: { isRead } });
  revalidatePath("/admin", "layout");
}

export async function deleteInquiry(id: string): Promise<void> {
  await requireAdmin();
  await db.contactInquiry.delete({ where: { id } });
  revalidatePath("/admin", "layout");
}

export async function setInvoiceStatus(id: string, status: InvoiceStatus): Promise<void> {
  await requireAdmin();
  if (!["PENDING", "INVOICED", "PAID", "DELIVERED"].includes(status)) return;
  await db.invoiceRequest.update({ where: { id }, data: { status } });
  revalidatePath("/admin/hub");
}

/* ── Assessments ── */

export async function createAssessment(): Promise<void> {
  await requireAdmin();
  const a = await db.assessment.create({
    data: { slug: `assessment-${Date.now().toString(36)}`, titleAr: "تقييم جديد", titleEn: "New assessment", descriptionAr: "", descriptionEn: "", tierThresholds: [3, 6, 9] },
  });
  redirect(`/admin/assessments/${a.id}`);
}

export async function duplicateAssessment(id: string): Promise<void> {
  await requireAdmin();
  const src = await db.assessment.findUnique({ where: { id }, include: { questions: { include: { options: true } } } });
  if (!src) return;
  const copy = await db.assessment.create({
    data: {
      slug: `${src.slug}-copy-${Date.now().toString(36)}`, titleAr: `${src.titleAr} (نسخة)`, titleEn: `${src.titleEn} (copy)`,
      descriptionAr: src.descriptionAr, descriptionEn: src.descriptionEn, isActive: false, tierThresholds: src.tierThresholds ?? [],
      questions: { create: src.questions.map((q) => ({ textAr: q.textAr, textEn: q.textEn, category: q.category, sortOrder: q.sortOrder,
        options: { create: q.options.map((o) => ({ textAr: o.textAr, textEn: o.textEn, points: o.points, sortOrder: o.sortOrder })) } })) },
    },
  });
  revalidatePath("/admin/assessments");
  redirect(`/admin/assessments/${copy.id}`);
}

export async function setAssessmentActive(id: string, isActive: boolean): Promise<void> {
  await requireAdmin();
  await db.assessment.update({ where: { id }, data: { isActive } });
  revalidatePath("/admin/assessments");
  revalidatePath("/", "layout");
}

export async function archiveAssessment(id: string): Promise<void> {
  await requireAdmin();
  await db.assessment.update({ where: { id }, data: { deletedAt: new Date(), isActive: false } });
  revalidatePath("/admin/assessments");
  revalidatePath("/", "layout");
}

type BuilderPayload = {
  slug: string; titleAr: string; titleEn: string; descriptionAr: string; descriptionEn: string; isActive: boolean; thresholds: number[];
  questions: { id?: string; textAr: string; textEn: string; category: number; options: { id?: string; textAr: string; textEn: string; points: number }[] }[];
};

/** Saves the whole assessment from the builder: settings, questions, options, order. Submissions are kept. */
export async function saveAssessment(id: string, _prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  let p: BuilderPayload;
  try { p = JSON.parse(String(form.get("payload"))) as BuilderPayload; } catch { return { ok: false, message: "Could not read the form." }; }
  const slug = slugify(p.slug);
  if (!slug) return { ok: false, message: "Add a link name (slug)." };
  if (!p.titleAr.trim() || !p.titleEn.trim()) return { ok: false, message: "Add the title in both languages." };
  const th = p.thresholds.map((n) => Math.max(0, Math.round(Number(n) || 0)));
  if (th.length !== 3 || !(th[0] <= th[1] && th[1] <= th[2])) return { ok: false, message: "Level thresholds must go up: Intermediate ≤ Pro ≤ Executive." };
  for (const [i, q] of p.questions.entries()) {
    if (!q.textAr.trim() || !q.textEn.trim()) return { ok: false, message: `Question ${i + 1} needs text in both languages.` };
    if (q.options.length < 2) return { ok: false, message: `Question ${i + 1} needs at least two options.` };
    if (q.options.some((o) => !o.textAr.trim() || !o.textEn.trim())) return { ok: false, message: `Every option in question ${i + 1} needs text in both languages.` };
  }
  const maxPossible = p.questions.reduce((s, q) => s + Math.max(0, ...q.options.map((o) => Number(o.points) || 0)), 0);
  try {
    await db.$transaction(async (tx) => {
      await tx.assessment.update({ where: { id }, data: { slug, titleAr: p.titleAr.trim(), titleEn: p.titleEn.trim(), descriptionAr: p.descriptionAr.trim(), descriptionEn: p.descriptionEn.trim(), isActive: p.isActive, tierThresholds: th } });
      const keepQ = p.questions.map((q) => q.id).filter((x): x is string => Boolean(x));
      await tx.assessmentQuestion.deleteMany({ where: { assessmentId: id, id: { notIn: keepQ } } });
      for (const [qi, q] of p.questions.entries()) {
        const qData = { textAr: q.textAr.trim(), textEn: q.textEn.trim(), category: Math.min(3, Math.max(0, q.category)), sortOrder: qi };
        const question = q.id
          ? await tx.assessmentQuestion.update({ where: { id: q.id }, data: qData })
          : await tx.assessmentQuestion.create({ data: { ...qData, assessmentId: id } });
        const keepO = q.options.map((o) => o.id).filter((x): x is string => Boolean(x));
        await tx.assessmentOption.deleteMany({ where: { questionId: question.id, id: { notIn: keepO } } });
        for (const [oi, o] of q.options.entries()) {
          const oData = { textAr: o.textAr.trim(), textEn: o.textEn.trim(), points: Math.round(Number(o.points) || 0), sortOrder: oi };
          if (o.id) await tx.assessmentOption.update({ where: { id: o.id }, data: oData });
          else await tx.assessmentOption.create({ data: { ...oData, questionId: question.id } });
        }
      }
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "";
    return { ok: false, message: /Unique constraint/i.test(msg) ? "Another assessment already uses that link name." : "Could not save the assessment." };
  }
  revalidatePath(`/admin/assessments/${id}`);
  revalidatePath("/", "layout");
  return { ok: true, message: th[2] > maxPossible ? `Saved. Note: the Executive threshold (${th[2]}) is above the maximum score (${maxPossible}).` : "Saved." };
}

export async function updateSubmission(id: string, data: { isTopPerformer?: boolean; adminNotes?: string }): Promise<void> {
  await requireAdmin();
  await db.assessmentSubmission.update({ where: { id }, data: { ...data, adminNotes: data.adminNotes?.slice(0, 4000) } });
  revalidatePath("/admin/assessments/submissions");
}

/* ── Blog ── */

export async function createPost(): Promise<void> {
  await requireAdmin();
  const post = await db.blogPost.create({
    data: { slug: `draft-${Date.now().toString(36)}`, titleAr: "مقال جديد", titleEn: "New article", excerptAr: "", excerptEn: "", contentAr: "", contentEn: "", categoryAr: "عام", categoryEn: "General" },
  });
  redirect(`/admin/blog/${post.id}`);
}

export async function savePost(id: string, _prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const get = (k: string) => String(form.get(k) ?? "").trim();
  const slug = slugify(get("slug"));
  if (!slug) return { ok: false, message: "Add a link name (slug)." };
  for (const k of ["titleAr", "titleEn"]) if (!get(k)) return { ok: false, message: "Add the title in both languages." };
  const status = get("status");
  const when = get("publishedAt");
  const publishedAt = when ? new Date(when) : null;
  if (status !== "draft" && (!publishedAt || Number.isNaN(publishedAt.getTime()))) return { ok: false, message: "Set a publish date." };
  const data: Prisma.BlogPostUpdateInput = {
    slug, titleAr: get("titleAr"), titleEn: get("titleEn"), excerptAr: get("excerptAr"), excerptEn: get("excerptEn"),
    contentAr: get("contentAr"), contentEn: get("contentEn"), categoryAr: get("categoryAr") || "عام", categoryEn: get("categoryEn") || "General",
    coverAltAr: get("coverAltAr") || null, coverAltEn: get("coverAltEn") || null,
    readingTimeMin: readingTime(get("contentEn") || get("contentAr")),
    published: status !== "draft",
    publishedAt: status === "draft" ? null : publishedAt,
  };
  const cover = form.get("coverFile");
  if (cover instanceof File && cover.size > 0) {
    try { data.coverImage = (await storeFile(cover, "images")).url; } catch (e) { return { ok: false, message: e instanceof UploadError ? e.message : "Upload failed." }; }
  } else if (form.get("removeCover") === "on") data.coverImage = null;
  try {
    await db.blogPost.update({ where: { id }, data });
  } catch (error) {
    return { ok: false, message: error instanceof Error && /Unique/i.test(error.message) ? "Another article already uses that link name." : "Could not save." };
  }
  revalidatePath("/", "layout");
  return { ok: true, message: status === "scheduled" && publishedAt && publishedAt > new Date() ? "Scheduled." : status === "draft" ? "Draft saved." : "Published." };
}

export async function deletePost(id: string): Promise<void> {
  await requireAdmin();
  await db.blogPost.update({ where: { id }, data: { deletedAt: new Date(), published: false } });
  revalidatePath("/", "layout");
  redirect("/admin/blog");
}
