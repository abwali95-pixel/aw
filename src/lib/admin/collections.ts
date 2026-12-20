/**
 * Field definitions for every list the dashboard can edit with the generic collection editor.
 * A bilingual field `title` maps to the columns titleAr / titleEn. A `list` field is a JSON string array
 * edited one item per line. Adding a list here is all it takes to make it editable.
 */
export type FieldType = "text" | "textarea" | "number" | "boolean" | "url" | "select" | "list" | "icon" | "file";

export type FieldDef = {
  name: string;
  label: string;
  type: FieldType;
  bilingual?: boolean;
  required?: boolean;
  options?: { value: string; label: string }[];
  help?: string;
  ltr?: boolean;
};

export type CollectionDef = {
  key: string;
  model: "siteMetric" | "timelineEntry" | "credential" | "contentBlock" | "caseStudy" | "serviceTier" | "navItem" | "socialLink" | "inquiryCategory" | "dataHubItem" | "redirect";
  title: string;
  description: string;
  section: "Home" | "About" | "Services" | "Site-wide" | "Tools hub" | "SEO";
  /** Fixed values every row in this collection has (e.g. a content-block group). */
  scope?: Record<string, string>;
  itemTitle: string; // column used as the row heading
  sortable: boolean;
  softDelete?: boolean;
  fields: FieldDef[];
};

const PLATFORMS = ["linkedin", "whatsapp", "email", "phone", "youtube", "instagram", "facebook", "tiktok", "x", "website"].map((v) => ({ value: v, label: v }));

const block = (key: string, group: string, title: string, description: string, section: CollectionDef["section"], withIcon: boolean, withBody: boolean, withLink = false): CollectionDef => ({
  key, model: "contentBlock", title, description, section, scope: { group }, itemTitle: "titleEn", sortable: true,
  fields: [
    { name: "title", label: "Title", type: "text", bilingual: true, required: true },
    ...(withBody ? [{ name: "body", label: "Text", type: "textarea" as const, bilingual: true }] : []),
    ...(withIcon ? [{ name: "icon", label: "Icon", type: "icon" as const }] : []),
    ...(withLink ? [{ name: "href", label: "Link (path like /services)", type: "text" as const, ltr: true }] : []),
    { name: "visible", label: "Show on site", type: "boolean" },
  ],
});

export const COLLECTIONS: CollectionDef[] = [
  {
    key: "metrics", model: "siteMetric", title: "Impact metrics", section: "Home", itemTitle: "value", sortable: true,
    description: "The four figures in the hero panel and the strip on the About page. The first four visible ones appear on the home page.",
    fields: [
      { name: "value", label: "Figure, as shown (e.g. $850K+)", type: "text", required: true, ltr: true },
      { name: "label", label: "Label", type: "text", bilingual: true, required: true },
      { name: "detail", label: "Detail line", type: "text", bilingual: true },
      { name: "icon", label: "Icon", type: "icon" },
      { name: "visible", label: "Show on site", type: "boolean" },
    ],
  },
  block("markets", "markets", "Markets and sectors", "The tiles under the hero.", "Home", false, false),
  block("core-services", "core_services", "Core services (home)", "The list in the first column under the hero.", "Home", true, true, true),
  block("method", "method_steps", "How I work (steps)", "The numbered steps on the home page.", "Home", false, true),
  {
    key: "case-studies", model: "caseStudy", title: "Featured work", section: "Home", itemTitle: "titleEn", sortable: true,
    description: "Case stories. The first featured one shows on the home page.",
    fields: [
      { name: "title", label: "Title", type: "text", bilingual: true, required: true },
      { name: "subtitle", label: "Subtitle", type: "text", bilingual: true, required: true },
      { name: "body", label: "Story", type: "textarea", bilingual: true, required: true },
      { name: "headline", label: "Big figure (e.g. +300%)", type: "text", required: true, ltr: true },
      { name: "headlineLabel", label: "Figure label", type: "text", bilingual: true, required: true },
      { name: "tags", label: "Tags (one per line)", type: "list", bilingual: true },
      { name: "featured", label: "Featured", type: "boolean" },
    ],
  },
  block("principles", "principles", "Method principles (About)", "The four cards under “Revenue architecture from first principles”.", "About", true, true),
  {
    key: "timeline", model: "timelineEntry", title: "Career timeline", section: "About", itemTitle: "company", sortable: true,
    description: "Roles on the About page, newest first.",
    fields: [
      { name: "period", label: "Period", type: "text", bilingual: true, required: true },
      { name: "company", label: "Company", type: "text", required: true, ltr: true },
      { name: "place", label: "Place", type: "text", bilingual: true },
      { name: "title", label: "Job title", type: "text", bilingual: true, required: true },
      { name: "body", label: "What you did", type: "textarea", bilingual: true, required: true },
      { name: "visible", label: "Show on site", type: "boolean" },
    ],
  },
  {
    key: "credentials", model: "credential", title: "Education, credentials and languages", section: "About", itemTitle: "textEn", sortable: true,
    description: "Cards at the bottom of the About page.",
    fields: [
      { name: "kind", label: "Kind", type: "select", options: [{ value: "education", label: "Education" }, { value: "certification", label: "Certification" }, { value: "language", label: "Languages" }] },
      { name: "text", label: "Text", type: "text", bilingual: true, required: true },
    ],
  },
  {
    key: "tiers", model: "serviceTier", title: "Training levels", section: "Services", itemTitle: "nameEn", sortable: true,
    description: "The four-level curriculum. Level 0–3 also sets the assessment result each level matches.",
    scope: { track: "A" },
    fields: [
      { name: "level", label: "Level number (0–3)", type: "number", required: true },
      { name: "name", label: "Name", type: "text", bilingual: true, required: true },
      { name: "audience", label: "Who it’s for", type: "text", bilingual: true, required: true },
      { name: "format", label: "Delivery format", type: "text", bilingual: true },
      { name: "syllabus", label: "Syllabus (one point per line)", type: "list", bilingual: true },
    ],
  },
  block("diagnostics", "diagnostics", "Diagnostics offers", "The three cards in the B2B commercial diagnostics track.", "Services", true, true),
  {
    key: "nav-header", model: "navItem", title: "Header menu", section: "Site-wide", scope: { location: "header" }, itemTitle: "labelEn", sortable: true,
    description: "Links in the top menu. Home is always first.",
    fields: [
      { name: "label", label: "Label", type: "text", bilingual: true, required: true },
      { name: "href", label: "Path (e.g. /about) or full URL", type: "text", required: true, ltr: true },
      { name: "visible", label: "Show", type: "boolean" },
    ],
  },
  {
    key: "nav-footer", model: "navItem", title: "Footer menu", section: "Site-wide", scope: { location: "footer" }, itemTitle: "labelEn", sortable: true,
    description: "Links in the footer columns.",
    fields: [
      { name: "label", label: "Label", type: "text", bilingual: true, required: true },
      { name: "href", label: "Path (e.g. /about) or full URL", type: "text", required: true, ltr: true },
      { name: "visible", label: "Show", type: "boolean" },
    ],
  },
  {
    key: "socials", model: "socialLink", title: "Contact channels", section: "Site-wide", itemTitle: "labelEn", sortable: true,
    description: "Social profiles, WhatsApp numbers and email. They appear as nodes in the Contact Orbit and in the footer.",
    fields: [
      { name: "platform", label: "Platform (sets the icon)", type: "select", options: PLATFORMS },
      { name: "label", label: "Label", type: "text", bilingual: true, required: true },
      { name: "url", label: "Link (https://…, mailto:…, https://wa.me/…)", type: "url", required: true, ltr: true },
      { name: "showInOrbit", label: "Show in Contact Orbit", type: "boolean" },
      { name: "showInFooter", label: "Show in footer and home", type: "boolean" },
    ],
  },
  {
    key: "inquiry-topics", model: "inquiryCategory", title: "Enquiry topics", section: "Site-wide", itemTitle: "labelEn", sortable: true,
    description: "Filled nodes in the Contact Orbit. Each opens a short form; messages land in the Inbox tagged with this topic.",
    fields: [
      { name: "code", label: "Code (stays fixed, used in the Inbox)", type: "text", required: true, ltr: true },
      { name: "label", label: "Label", type: "text", bilingual: true, required: true },
      { name: "prompt", label: "Question above the message box", type: "text", bilingual: true, required: true },
      { name: "icon", label: "Icon", type: "icon" },
      { name: "showInOrbit", label: "Show in Contact Orbit", type: "boolean" },
    ],
  },
  {
    key: "hub-items", model: "dataHubItem", title: "Tools hub items", section: "Tools hub", itemTitle: "titleEn", sortable: true, softDelete: true,
    description: "Free templates, paid products, books and videos. Free templates need a file; books and videos need a link.",
    fields: [
      { name: "type", label: "Type", type: "select", options: [
        { value: "FREE_TEMPLATE", label: "Free template" }, { value: "PAID_SYSTEM", label: "Paid system" },
        { value: "PAID_INTELLIGENCE", label: "Paid market intelligence" }, { value: "BOOK_RESOURCE", label: "Book" }, { value: "VIDEO_RESOURCE", label: "Video" },
      ] },
      { name: "title", label: "Title", type: "text", bilingual: true, required: true },
      { name: "description", label: "Description", type: "textarea", bilingual: true, required: true },
      { name: "tierLevel", label: "Level (0–3)", type: "number" },
      { name: "price", label: "Price in USD (empty = priced by scope)", type: "number" },
      { name: "fileUrl", label: "File (for free templates)", type: "file" },
      { name: "externalUrl", label: "External link (books, videos)", type: "url", ltr: true },
      { name: "isPublished", label: "Published", type: "boolean" },
    ],
  },
  {
    key: "redirects", model: "redirect", title: "Redirects", section: "SEO", itemTitle: "fromPath", sortable: false,
    description: "Send old links to new pages. Use paths like /en/old-page. Applied whenever the old path isn’t an existing page.",
    fields: [
      { name: "fromPath", label: "From path", type: "text", required: true, ltr: true },
      { name: "toPath", label: "To path or URL", type: "text", required: true, ltr: true },
      { name: "permanent", label: "Permanent (301)", type: "boolean" },
    ],
  },
];

export function getCollection(key: string): CollectionDef | undefined {
  return COLLECTIONS.find((c) => c.key === key);
}

/** Expands bilingual fields into their two database columns. */
export function columnsOf(field: FieldDef): string[] {
  return field.bilingual ? [`${field.name}Ar`, `${field.name}En`] : [field.name];
}

/** The `where` that selects this collection's live rows. */
export function scopeWhere(def: CollectionDef): Record<string, unknown> {
  return { ...(def.scope ?? {}), ...(def.softDelete ? { deletedAt: null } : {}) };
}
