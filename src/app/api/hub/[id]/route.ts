import { NextResponse } from "next/server";
import { db, hasDatabase } from "@/lib/db";
import { recordEvent } from "@/lib/analytics";

/** Free template download: counts it, records the event and redirects to the stored file. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const locale = new URL(req.url).searchParams.get("locale") === "en" ? "en" : "ar";
  const back = NextResponse.redirect(new URL(`/${locale}/hub`, req.url));
  if (!hasDatabase) return back;
  const item = await db.dataHubItem.findFirst({ where: { id, isPublished: true, deletedAt: null } });
  const target = item?.fileUrl || item?.externalUrl;
  if (!item || !target) return back;
  await db.dataHubItem.update({ where: { id }, data: { downloadCount: { increment: 1 } } });
  await recordEvent({ type: "TEMPLATE_DOWNLOAD", path: `/${locale}/hub`, locale, label: item.titleEn }, req.headers);
  return NextResponse.redirect(new URL(target, req.url));
}
