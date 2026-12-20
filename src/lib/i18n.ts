export const locales = ["ar", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "ar";

export function isLocale(value: string | undefined | null): value is Locale {
  return value === "ar" || value === "en";
}

export function dir(locale: Locale): "rtl" | "ltr" {
  return locale === "ar" ? "rtl" : "ltr";
}

/** Path with locale prefix. `href` may already be absolute (http, mailto, tel). */
export function localeHref(locale: Locale, href: string): string {
  if (/^(https?:|mailto:|tel:|#)/.test(href)) return href;
  const clean = href === "/" ? "" : href.startsWith("/") ? href : `/${href}`;
  return `/${locale}${clean}`;
}

type Bilingual<K extends string> = { [P in `${K}Ar` | `${K}En`]: unknown };

/** Read `obj.<key>Ar` or `obj.<key>En` for the locale, falling back to the other language. */
export function pick<K extends string>(obj: Bilingual<K>, key: K, locale: Locale): string {
  const record = obj as Record<string, unknown>;
  const primary = record[`${key}${locale === "ar" ? "Ar" : "En"}`];
  const fallback = record[`${key}${locale === "ar" ? "En" : "Ar"}`];
  if (typeof primary === "string" && primary.trim()) return primary;
  return typeof fallback === "string" ? fallback : "";
}

/** Same as `pick` for JSON string-array fields. */
export function pickList<K extends string>(obj: Bilingual<K>, key: K, locale: Locale): string[] {
  const record = obj as Record<string, unknown>;
  const value = record[`${key}${locale === "ar" ? "Ar" : "En"}`];
  return Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : [];
}

export function formatDate(date: Date, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-SY-u-nu-latn" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}
