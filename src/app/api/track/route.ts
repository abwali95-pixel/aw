import { z } from "zod";
import { recordEvent } from "@/lib/analytics";

const schema = z.object({
  type: z.enum(["PAGE_VIEW", "PAGE_LEAVE", "ASSESSMENT_START", "OUTBOUND_CLICK"]),
  path: z.string().max(300).regex(/^\/(ar|en)(\/|$)/),
  locale: z.string().max(5),
  referrer: z.string().max(1000).nullish(),
  label: z.string().max(200).nullish(),
  durationMs: z.number().int().min(0).max(86400000).nullish(),
  utmSource: z.string().max(100).nullish(),
  utmMedium: z.string().max(100).nullish(),
  utmCampaign: z.string().max(100).nullish(),
});

export async function POST(req: Request) {
  let body: unknown;
  try { body = await req.json(); } catch { return new Response(null, { status: 400 }); }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return new Response(null, { status: 400 });
  await recordEvent(parsed.data, req.headers);
  return new Response(null, { status: 204 });
}
