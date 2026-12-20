/** SEO checks shared by the server (audit page) and the browser (live editor feedback). */

/** Crawlers that collect training data for AI models; blocked from robots.txt when the admin opts in. */
export const AI_CRAWLERS = ["GPTBot", "ChatGPT-User", "ClaudeBot", "anthropic-ai", "Google-Extended", "PerplexityBot", "CCBot", "Bytespider"];

export const SEO_LIMITS = { titleMin: 30, titleMax: 60, descMin: 70, descMax: 160 } as const;

export const SUPPORTED_SCHEMA_TYPES = ["Person", "Organization", "ProfessionalService", "Course", "Article", "BlogPosting", "WebSite", "FAQPage", "BreadcrumbList", "Service"] as const;

export type JsonLdCheck = { ok: boolean; messages: string[] };

/** Validates admin-entered JSON-LD: parseable, has @context and a supported @type, and the type's key fields. */
export function validateJsonLd(text: string): JsonLdCheck {
  if (!text.trim()) return { ok: true, messages: [] };
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { ok: false, messages: ["Not valid JSON."] };
  }
  const items = Array.isArray(data) ? data : [data];
  const messages: string[] = [];
  for (const item of items) {
    if (typeof item !== "object" || item === null) { messages.push("Each item must be an object."); continue; }
    const rec = item as Record<string, unknown>;
    if (rec["@context"] !== "https://schema.org" && rec["@context"] !== "http://schema.org") messages.push("@context should be https://schema.org.");
    const type = String(rec["@type"] ?? "");
    if (!(SUPPORTED_SCHEMA_TYPES as readonly string[]).includes(type)) messages.push(`@type "${type || "missing"}" is not one of: ${SUPPORTED_SCHEMA_TYPES.join(", ")}.`);
    const required: Record<string, string[]> = {
      Person: ["name"], Organization: ["name", "url"], ProfessionalService: ["name"], Course: ["name", "description", "provider"],
      Article: ["headline", "author"], BlogPosting: ["headline", "author"], WebSite: ["name", "url"], FAQPage: ["mainEntity"],
      BreadcrumbList: ["itemListElement"], Service: ["name"],
    };
    for (const field of required[type] ?? []) if (!(field in rec)) messages.push(`${type} is missing "${field}".`);
  }
  return { ok: messages.length === 0, messages };
}

export type AuditIssue = { level: "error" | "warning" | "tip"; message: string };
export type AuditResult = { score: number; issues: AuditIssue[] };

type AuditInput = {
  titleAr?: string | null; titleEn?: string | null; descAr?: string | null; descEn?: string | null;
  keywordAr?: string | null; keywordEn?: string | null; ogImage?: string | null; defaultOgImage?: string | null;
  canonicalUrl?: string | null; noIndex?: boolean; jsonLd?: string | null;
  duplicates?: string[]; extra?: AuditIssue[];
};

/** Scores one page's SEO setup out of 100 and lists what to fix, most serious first. */
export function auditSeo(input: AuditInput): AuditResult {
  const issues: AuditIssue[] = [];
  const check = (lang: string, title?: string | null, desc?: string | null, keyword?: string | null) => {
    if (!title) issues.push({ level: "error", message: `${lang} title is missing.` });
    else if (title.length > SEO_LIMITS.titleMax) issues.push({ level: "warning", message: `${lang} title is ${title.length} characters; Google cuts it after about ${SEO_LIMITS.titleMax}.` });
    else if (title.length < SEO_LIMITS.titleMin) issues.push({ level: "tip", message: `${lang} title is short (${title.length}). ${SEO_LIMITS.titleMin}–${SEO_LIMITS.titleMax} characters works best.` });
    if (!desc) issues.push({ level: "error", message: `${lang} description is missing.` });
    else if (desc.length > SEO_LIMITS.descMax) issues.push({ level: "warning", message: `${lang} description is ${desc.length} characters; keep it under ${SEO_LIMITS.descMax}.` });
    else if (desc.length < SEO_LIMITS.descMin) issues.push({ level: "tip", message: `${lang} description is short (${desc.length}). Aim for ${SEO_LIMITS.descMin}–${SEO_LIMITS.descMax}.` });
    if (keyword) {
      const k = keyword.toLowerCase();
      if (title && !title.toLowerCase().includes(k)) issues.push({ level: "tip", message: `${lang} focus keyword “${keyword}” isn’t in the title.` });
      if (desc && !desc.toLowerCase().includes(k)) issues.push({ level: "tip", message: `${lang} focus keyword “${keyword}” isn’t in the description.` });
    } else issues.push({ level: "tip", message: `No ${lang} focus keyword set.` });
  };
  check("Arabic", input.titleAr, input.descAr, input.keywordAr);
  check("English", input.titleEn, input.descEn, input.keywordEn);
  if (!input.ogImage && !input.defaultOgImage) issues.push({ level: "warning", message: "No share image: links will show without a picture on LinkedIn and WhatsApp." });
  if (input.canonicalUrl) {
    try { new URL(input.canonicalUrl); } catch { issues.push({ level: "error", message: "Canonical URL is not a full URL." }); }
  }
  if (input.noIndex) issues.push({ level: "warning", message: "This page is hidden from search engines (noindex)." });
  if (input.jsonLd) {
    const ld = validateJsonLd(input.jsonLd);
    for (const m of ld.messages) issues.push({ level: "error", message: `Structured data: ${m}` });
  }
  for (const d of input.duplicates ?? []) issues.push({ level: "warning", message: d });
  issues.push(...(input.extra ?? []));
  const penalty = issues.reduce((sum, i) => sum + (i.level === "error" ? 15 : i.level === "warning" ? 8 : 2), 0);
  const order = { error: 0, warning: 1, tip: 2 };
  return { score: Math.max(0, 100 - penalty), issues: issues.sort((a, b) => order[a.level] - order[b.level]) };
}
