"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/utils";
import { localeHref, type Locale } from "@/lib/i18n";

type Props = {
  locale: Locale;
  brand: string;
  role: string;
  logoText: string;
  items: { href: string; label: string }[];
  labels: { home: string; menu: string; letsTalk: string; switchLang: string; light: string; dark: string };
};

export function SiteNav({ locale, brand, role, logoText, items, labels }: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  useEffect(() => setOpen(false), [pathname]);

  const rest = pathname.replace(/^\/(ar|en)(?=\/|$)/, "") || "/";
  const other: Locale = locale === "ar" ? "en" : "ar";
  const isDark = mounted && resolvedTheme === "dark";
  const all = [{ href: "/", label: labels.home }, ...items];

  return (
    <header className="site-header">
      <Link href={localeHref(locale, "/")} className="logo" aria-label={brand}>
        <i>{logoText}</i>
        <span><b>{brand}</b><small>{role}</small></span>
      </Link>
      <nav className={cn("site-links", open && "open")} aria-label={labels.menu}>
        {all.map((item) => {
          const active = item.href === "/" ? rest === "/" : rest.startsWith(item.href);
          return (
            <Link key={item.href} href={localeHref(locale, item.href)} aria-current={active ? "page" : undefined}>
              {item.label}
            </Link>
          );
        })}
      </nav>
      <button
        type="button"
        className="btn btn-icon"
        onClick={() => setTheme(isDark ? "light" : "dark")}
        aria-label={isDark ? labels.light : labels.dark}
        title={isDark ? labels.light : labels.dark}
      >
        <Icon name={isDark ? "sun" : "moon"} />
      </button>
      <Link
        href={localeHref(other, rest)}
        className="btn btn-sm"
        hrefLang={other}
        lang={other}
        onClick={() => { document.cookie = `locale=${other};path=/;max-age=31536000;samesite=lax`; }}
      >
        {labels.switchLang}
      </Link>
      <Link href={localeHref(locale, "/contact")} className="btn btn-outline btn-sm hide-sm">
        {labels.letsTalk} <Icon name="arrow" className="flip" />
      </Link>
      <button type="button" className="btn btn-sm menu-btn" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        {labels.menu}
      </button>
    </header>
  );
}
