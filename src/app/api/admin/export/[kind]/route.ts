import { auth } from "@/auth";
import { db } from "@/lib/db";
import { toCsv } from "@/lib/utils";
import { resolveRange } from "@/lib/analytics-report";

/** CSV exports for the dashboard. Admin session required. */
export async function GET(req: Request, { params }: { params: Promise<{ kind: string }> }) {
  if (!(await auth())?.user) return new Response("Unauthorized", { status: 401 });
  const { kind } = await params;
  const url = new URL(req.url);
  let rows: unknown[][];

  if (kind === "submissions") {
    const where = {
      ...(url.searchParams.get("assessment") ? { assessmentId: url.searchParams.get("assessment")! } : {}),
      ...(url.searchParams.get("tier") ? { assignedTier: Number(url.searchParams.get("tier")) } : {}),
      ...(url.searchParams.get("min") ? { totalScore: { gte: Number(url.searchParams.get("min")) } } : {}),
      ...(url.searchParams.get("top") === "1" ? { isTopPerformer: true } : {}),
    };
    const subs = await db.assessmentSubmission.findMany({ where, orderBy: { createdAt: "desc" }, include: { assessment: { select: { titleEn: true } } } });
    rows = [["Date", "Assessment", "Name", "Email", "Phone", "Company", "Years", "Score", "Max", "Level", "Top performer", "Notes"],
      ...subs.map((s) => [s.createdAt.toISOString(), s.assessment.titleEn, s.fullName, s.email, s.phone, s.company, s.yearsExperience, s.totalScore, s.maxScore, s.assignedTier, s.isTopPerformer ? "yes" : "", s.adminNotes])];
  } else if (kind === "inquiries") {
    const list = await db.contactInquiry.findMany({ orderBy: { createdAt: "desc" } });
    rows = [["Date", "Topic", "Name", "Email", "Phone", "Organisation", "Language", "Read", "Message"],
      ...list.map((m) => [m.createdAt.toISOString(), m.category, m.fullName, m.email, m.phone, m.organization, m.locale, m.isRead ? "yes" : "", m.message])];
  } else if (kind === "invoices") {
    const list = await db.invoiceRequest.findMany({ orderBy: { createdAt: "desc" }, include: { item: { select: { titleEn: true, price: true } } } });
    rows = [["Date", "Product", "Price USD", "Name", "Company", "Email", "WhatsApp", "Status", "Notes"],
      ...list.map((i) => [i.createdAt.toISOString(), i.item.titleEn, i.item.price, i.fullName, i.companyName, i.email, i.whatsapp, i.status, i.notes])];
  } else if (kind === "analytics") {
    const r = resolveRange(url.searchParams.get("range") ?? "90d", url.searchParams.get("from") ?? undefined, url.searchParams.get("to") ?? undefined);
    const events = await db.analyticsEvent.findMany({ where: { createdAt: { gte: r.from, lte: r.to } }, orderBy: { createdAt: "desc" }, take: 100000 });
    rows = [["Time", "Event", "Path", "Locale", "Referrer", "UTM source", "UTM medium", "UTM campaign", "Device", "Browser", "OS", "Country", "Visitor", "Duration ms", "Label"],
      ...events.map((e) => [e.createdAt.toISOString(), e.eventType, e.path, e.locale, e.referrerHost, e.utmSource, e.utmMedium, e.utmCampaign, e.deviceType, e.browser, e.os, e.country, e.sessionHash.slice(0, 8), e.durationMs, e.label])];
  } else {
    return new Response("Not found", { status: 404 });
  }

  return new Response(`\uFEFF${toCsv(rows)}`, {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${kind}-${new Date().toISOString().slice(0, 10)}.csv"` },
  });
}
