/**
 * AI copy assistant for the CMS.
 *
 * Translates or polishes the site's Arabic and English text and writes the result straight into the database,
 * so it shows on the site and stays editable in the dashboard (Text & labels, Page content).
 *
 * Usage:
 *   npm run seed:ai-copy -- --mode translate --from ar --keys home.    # fill English from Arabic for home.* texts
 *   npm run seed:ai-copy -- --mode refine --keys services. --dry-run   # preview a polished rewrite, change nothing
 *   npm run seed:ai-copy -- --mode refine --target blocks              # polish cards and steps (ContentBlock rows)
 *
 * Environment (.env):
 *   AI_API_KEY   required
 *   AI_PROVIDER  "anthropic" (default) or "openai" (any OpenAI-compatible API)
 *   AI_MODEL     model name; defaults to claude-sonnet-5-5 for Anthropic, required for OpenAI-compatible
 *   AI_BASE_URL  base URL for OpenAI-compatible APIs (default https://api.openai.com/v1)
 *
 * Always run with --dry-run first and read the output. Nothing is published without your review in the dashboard afterwards.
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { COPY_DEFAULTS } from "../src/lib/content/copy-defaults";

type Pair = { ar: string; en: string };
type Args = { mode: "translate" | "refine"; from: "ar" | "en"; keys: string; target: "copy" | "blocks"; dryRun: boolean; batch: number };

function parseArgs(argv: string[]): Args {
  const get = (name: string) => { const i = argv.indexOf(`--${name}`); return i >= 0 ? argv[i + 1] : undefined; };
  const mode = get("mode");
  if (mode !== "translate" && mode !== "refine") throw new Error("Pass --mode translate or --mode refine.");
  return {
    mode,
    from: get("from") === "en" ? "en" : "ar",
    keys: get("keys") ?? "",
    target: get("target") === "blocks" ? "blocks" : "copy",
    dryRun: argv.includes("--dry-run"),
    batch: Math.max(1, Math.min(60, Number(get("batch") ?? 25))),
  };
}

const VOICE = `You write website copy for Abdulrahman Wali, a B2B sales architect and commercial educator working across MENA and the GCC.
Voice: direct, confident, specific, plain words, short sentences, no hype, no corporate filler, no em dashes, no exclamation marks.
Arabic: Modern Standard Arabic suitable for Gulf and Levant executives, natural rather than literal; keep brand and product names (ERP, SaaS, CRM, LinkedIn, WhatsApp) in Latin script.
Never invent facts, numbers, clients or credentials. Keep any {placeholders}, numbers, currency and line breaks exactly.`;

function prompt(args: Args, items: Record<string, Pair>): string {
  const task = args.mode === "translate"
    ? `Translate each item from ${args.from === "ar" ? "Arabic to English" : "English to Arabic"}. Keep the ${args.from === "ar" ? "Arabic" : "English"} text exactly as given and write the other language.`
    : "Polish both languages for clarity and executive tone. Keep the meaning, keep each text within 20% of its current length, and keep both languages saying the same thing.";
  return `${VOICE}\n\nTask: ${task}\n\nReturn ONLY a JSON object with the same keys, each value {"ar": "...", "en": "..."}. No commentary.\n\n${JSON.stringify(items, null, 2)}`;
}

async function callModel(text: string): Promise<string> {
  const key = process.env.AI_API_KEY;
  if (!key) throw new Error("Set AI_API_KEY in .env.");
  const provider = process.env.AI_PROVIDER ?? "anthropic";
  if (provider === "anthropic") {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model: process.env.AI_MODEL ?? "claude-sonnet-5-5", max_tokens: 8000, messages: [{ role: "user", content: text }] }),
    });
    if (!res.ok) throw new Error(`Anthropic API ${res.status}: ${await res.text()}`);
    const data = (await res.json()) as { content: { type: string; text?: string }[] };
    return data.content.filter((c) => c.type === "text").map((c) => c.text ?? "").join("");
  }
  const model = process.env.AI_MODEL;
  if (!model) throw new Error("Set AI_MODEL for OpenAI-compatible providers.");
  const res = await fetch(`${process.env.AI_BASE_URL ?? "https://api.openai.com/v1"}/chat/completions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({ model, messages: [{ role: "user", content: text }], response_format: { type: "json_object" } }),
  });
  if (!res.ok) throw new Error(`API ${res.status}: ${await res.text()}`);
  const data = (await res.json()) as { choices: { message: { content: string } }[] };
  return data.choices[0]?.message.content ?? "";
}

function parseJson(text: string): Record<string, Pair> {
  const start = text.indexOf("{"), end = text.lastIndexOf("}");
  const parsed = JSON.parse(text.slice(start, end + 1)) as Record<string, Partial<Pair>>;
  const out: Record<string, Pair> = {};
  for (const [k, v] of Object.entries(parsed)) if (typeof v?.ar === "string" && typeof v?.en === "string") out[k] = { ar: v.ar.trim(), en: v.en.trim() };
  return out;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL ?? "" }) });
  try {
    const items: Record<string, Pair> = {};
    if (args.target === "copy") {
      const overrides = new Map((await db.copyEntry.findMany()).map((r) => [r.key, r]));
      for (const [key, ar, en] of COPY_DEFAULTS) {
        if (!key.startsWith(args.keys)) continue;
        const o = overrides.get(key);
        items[key] = { ar: o?.ar ?? ar, en: o?.en ?? en };
      }
    } else {
      for (const b of await db.contentBlock.findMany({ orderBy: [{ group: "asc" }, { sortOrder: "asc" }] })) {
        if (!b.group.startsWith(args.keys)) continue;
        items[`${b.id}.title`] = { ar: b.titleAr, en: b.titleEn };
        if (b.bodyAr || b.bodyEn) items[`${b.id}.body`] = { ar: b.bodyAr ?? "", en: b.bodyEn ?? "" };
      }
    }
    const keys = Object.keys(items);
    if (!keys.length) return console.log("Nothing matched --keys.");
    console.log(`${args.mode} ${keys.length} texts (${args.target})${args.dryRun ? " — dry run, nothing will be saved" : ""}\n`);

    for (let i = 0; i < keys.length; i += args.batch) {
      const slice = Object.fromEntries(keys.slice(i, i + args.batch).map((k) => [k, items[k]]));
      const result = parseJson(await callModel(prompt(args, slice)));
      for (const [key, next] of Object.entries(result)) {
        const before = slice[key];
        if (!before || (before.ar === next.ar && before.en === next.en)) continue;
        console.log(`• ${key}\n  AR: ${before.ar}\n   → ${next.ar}\n  EN: ${before.en}\n   → ${next.en}\n`);
        if (args.dryRun) continue;
        if (args.target === "copy") {
          await db.copyEntry.upsert({ where: { key }, update: next, create: { key, ...next } });
        } else {
          const [id, field] = key.split(".");
          await db.contentBlock.update({ where: { id }, data: field === "title" ? { titleAr: next.ar, titleEn: next.en } : { bodyAr: next.ar, bodyEn: next.en } });
        }
      }
    }
    console.log(args.dryRun ? "Dry run finished." : "Saved. Review the changes in the dashboard; Reset restores any original text.");
  } finally {
    await db.$disconnect();
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
