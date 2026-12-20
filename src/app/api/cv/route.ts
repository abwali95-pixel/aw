import { NextResponse } from "next/server";
import { db, hasDatabase } from "@/lib/db";
import { recordEvent } from "@/lib/analytics";

/** Serves the active CV: counts the download, then redirects to the file. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const locale = url.searchParams.get("locale") === "en" ? "en" : "ar";
  if (!hasDatabase) return NextResponse.redirect(new URL(`/${locale}/about`, req.url));
  const settings = await db.siteSettings.findUnique({ where: { id: "site" } });
  if (!settings?.activeCvUrl) return NextResponse.redirect(new URL(`/${locale}/about`, req.url));
  await db.siteSettings.update({ where: { id: "site" }, data: { cvDownloadCount: { increment: 1 } } });
  await recordEvent({ type: "CV_DOWNLOAD", path: `/${locale}/about`, locale }, req.headers);
  return NextResponse.redirect(new URL(settings.activeCvUrl, req.url));
}
