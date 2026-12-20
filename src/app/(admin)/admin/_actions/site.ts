"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { installStartingContent } from "@/lib/content/install";
import { AuthError } from "next-auth";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { signIn, signOut } from "@/auth";
import { db } from "@/lib/db";
import { requireAdmin, type ActionState } from "@/lib/admin";
import { storeFile, UploadError } from "@/lib/storage";
import { COPY_DEFAULTS } from "@/lib/content/copy-defaults";
import { validateJsonLd } from "@/lib/seo";
import type { Prisma } from "@/generated/prisma/client";

/* ── Session ── */

export async function login(_prev: ActionState, form: FormData): Promise<ActionState> {
  const from = String(form.get("from") ?? "");
  try {
    await signIn("credentials", {
      email: form.get("email"),
      password: form.get("password"),
      redirect: false,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      await new Promise((r) => setTimeout(r, 600)); // slow down guessing
      return { ok: false, message: "Email or password is wrong." };
    }
    throw error;
  }
  // Signed in. On a fresh database, install the starting content once, then refresh the public site.
  if (!(await db.siteSettings.findUnique({ where: { id: "site" }, select: { id: true } }))) {
    await installStartingContent(db);
    revalidatePath("/", "layout");
  }
  redirect(from.startsWith("/admin") && !from.startsWith("//") ? from : "/admin");
}

export async function logout(): Promise<void> {
  await signOut({ redirectTo: "/admin/login" });
}

export async function changePassword(_prev: ActionState, form: FormData): Promise<ActionState> {
  const { email } = await requireAdmin();
  const parsed = z.object({ current: z.string().min(1), next: z.string().min(12, "Use at least 12 characters.").max(200), confirm: z.string() })
    .refine((v) => v.next === v.confirm, { message: "The new passwords don’t match." })
    .safeParse(Object.fromEntries(form));
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Check the fields." };
  const user = await db.adminUser.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(parsed.data.current, user.passwordHash))) return { ok: false, message: "Current password is wrong." };
  await db.adminUser.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(parsed.data.next, 12) } });
  return { ok: true, message: "Password changed." };
}

/* ── Text & labels ── */

export async function saveCopy(_prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const defaults = new Map(COPY_DEFAULTS.map(([key, ar, en]) => [key, { ar, en }]));
  const keys = form.getAll("key").map(String).filter((k) => defaults.has(k));
  let changed = 0;
  for (const key of keys) {
    const ar = String(form.get(`${key}__ar`) ?? "").trim().slice(0, 5000);
    const en = String(form.get(`${key}__en`) ?? "").trim().slice(0, 5000);
    const def = defaults.get(key)!;
    if (ar === def.ar && en === def.en) {
      changed += (await db.copyEntry.deleteMany({ where: { key } })).count;
    } else {
      await db.copyEntry.upsert({ where: { key }, update: { ar: ar || def.ar, en: en || def.en }, create: { key, ar: ar || def.ar, en: en || def.en } });
      changed++;
    }
  }
  revalidatePath("/", "layout");
  return { ok: true, message: changed ? "Saved." : "No changes." };
}

export async function resetCopy(key: string): Promise<void> {
  await requireAdmin();
  await db.copyEntry.deleteMany({ where: { key } });
  revalidatePath("/", "layout");
}

/* ── Site settings (profile, brand, integrations, global SEO) ── */

const str = (form: FormData, key: string) => {
  const v = form.get(key);
  return typeof v === "string" ? v.trim() : undefined;
};
const opt = (form: FormData, key: string) => {
  const v = str(form, key);
  return v === undefined ? undefined : v || null;
};

export async function saveSettings(_prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const data: Prisma.SiteSettingsUpdateInput = {};
  const required = ["brandNameAr", "brandNameEn", "roleAr", "roleEn", "logoText", "siteUrl", "titleTemplateAr", "titleTemplateEn"] as const;
  for (const key of required) {
    const v = str(form, key);
    if (v === undefined) continue;
    if (!v) return { ok: false, message: `${key} can’t be empty.` };
    data[key] = v;
  }
  const optional = ["availabilityAr", "availabilityEn", "contactEmail", "defaultDescAr", "defaultDescEn", "defaultOgImage", "twitterHandle", "googleVerification", "bingVerification", "yandexVerification", "robotsTxt", "photoUrl", "activeCvUrl"] as const;
  for (const key of optional) {
    const v = opt(form, key);
    if (v !== undefined) data[key] = v;
  }
  const color = str(form, "primaryColor");
  if (color !== undefined) {
    if (!/^#[0-9a-f]{6}$/i.test(color)) return { ok: false, message: "Primary colour must be a hex value like #c8364a." };
    data.primaryColor = color;
  }
  const theme = str(form, "defaultTheme");
  if (theme !== undefined) data.defaultTheme = ["light", "dark", "system"].includes(theme) ? theme : "system";
  const ga = opt(form, "ga4MeasurementId");
  if (ga !== undefined) {
    if (ga && !/^G-[A-Z0-9]+$/.test(ga)) return { ok: false, message: "GA4 Measurement ID looks like G-XXXXXXXXXX." };
    data.ga4MeasurementId = ga;
  }
  if (form.has("siteUrl")) {
    try { new URL(String(form.get("siteUrl"))); } catch { return { ok: false, message: "Site URL must be a full URL." }; }
  }
  if (form.has("__booleans")) {
    for (const key of String(form.get("__booleans")).split(",")) {
      if (key === "firstPartyAnalytics" || key === "blockAiCrawlers") data[key] = form.get(key) === "on";
    }
  }
  if (form.has("globalJsonLd")) {
    const text = String(form.get("globalJsonLd") ?? "").trim();
    const check = validateJsonLd(text);
    if (!check.ok) return { ok: false, message: `Structured data: ${check.messages.join(" ")}` };
    data.globalJsonLd = text ? (JSON.parse(text) as Prisma.InputJsonValue) : undefined;
  }
  for (const [field, folder] of [["photoFile", "images"], ["cvFile", "cv"], ["ogFile", "images"]] as const) {
    const file = form.get(field);
    if (file instanceof File && file.size > 0) {
      try {
        if (field === "cvFile" && file.type !== "application/pdf") return { ok: false, message: "The CV must be a PDF." };
        if (field !== "cvFile" && !file.type.startsWith("image/")) return { ok: false, message: "Choose an image file." };
        const stored = await storeFile(file, folder);
        await db.mediaAsset.create({ data: { url: stored.url, fileName: stored.fileName, mimeType: stored.mimeType, sizeBytes: stored.sizeBytes } });
        if (field === "photoFile") data.photoUrl = stored.url;
        if (field === "cvFile") data.activeCvUrl = stored.url;
        if (field === "ogFile") data.defaultOgImage = stored.url;
      } catch (error) {
        return { ok: false, message: error instanceof UploadError ? error.message : "Upload failed." };
      }
    }
  }
  await db.siteSettings.update({ where: { id: "site" }, data });
  revalidatePath("/", "layout");
  return { ok: true, message: "Saved." };
}

/* ── Media library ── */

export async function uploadMedia(_prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const files = form.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  if (!files.length) return { ok: false, message: "Choose at least one file." };
  try {
    for (const file of files) {
      const stored = await storeFile(file, file.type.startsWith("image/") ? "images" : "files");
      await db.mediaAsset.create({ data: { ...stored, altAr: opt(form, "altAr") ?? null, altEn: opt(form, "altEn") ?? null } });
    }
  } catch (error) {
    return { ok: false, message: error instanceof UploadError ? error.message : "Upload failed." };
  }
  revalidatePath("/admin/media");
  return { ok: true, message: `${files.length} file${files.length > 1 ? "s" : ""} uploaded.` };
}

export async function deleteMedia(id: string): Promise<void> {
  await requireAdmin();
  await db.mediaAsset.delete({ where: { id } });
  revalidatePath("/admin/media");
}

/* ── Per-route SEO ── */

export async function saveRouteSeo(routePath: string, _prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const jsonText = String(form.get("jsonLdSchema") ?? "").trim();
  const check = validateJsonLd(jsonText);
  if (!check.ok) return { ok: false, message: `Structured data: ${check.messages.join(" ")}` };
  const canonical = opt(form, "canonicalUrl") ?? null;
  if (canonical) { try { new URL(canonical); } catch { return { ok: false, message: "Canonical URL must be a full URL." }; } }
  const priority = Number(form.get("sitemapPriority") ?? 0.7);
  const data = {
    metaTitleAr: opt(form, "metaTitleAr") ?? null, metaTitleEn: opt(form, "metaTitleEn") ?? null,
    metaDescAr: opt(form, "metaDescAr") ?? null, metaDescEn: opt(form, "metaDescEn") ?? null,
    focusKeywordAr: opt(form, "focusKeywordAr") ?? null, focusKeywordEn: opt(form, "focusKeywordEn") ?? null,
    ogImage: opt(form, "ogImage") ?? null, canonicalUrl: canonical,
    noIndex: form.get("noIndex") === "on", noFollow: form.get("noFollow") === "on",
    sitemapPriority: Number.isFinite(priority) ? Math.min(1, Math.max(0, priority)) : 0.7,
    changeFreq: String(form.get("changeFreq") ?? "monthly"),
    jsonLdSchema: jsonText ? (JSON.parse(jsonText) as Prisma.InputJsonValue) : undefined,
  };
  const blogPostId = routePath.startsWith("post:") ? routePath.slice(5) : null;
  if (blogPostId) await db.seoConfig.upsert({ where: { blogPostId }, update: data, create: { ...data, blogPostId } });
  else await db.seoConfig.upsert({ where: { routePath }, update: data, create: { ...data, routePath } });
  revalidatePath("/", "layout");
  return { ok: true, message: "SEO saved." };
}
