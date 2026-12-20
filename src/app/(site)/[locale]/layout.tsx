import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import Script from "next/script";
import { Suspense, type ReactNode } from "react";
import "../../globals.css";
import "../../site.css";
import { inter, plexArabic, signatureArabic, signatureLatin } from "@/lib/fonts";
import { dir, isLocale, locales, pick } from "@/lib/i18n";
import { getNav, getSettings, getT } from "@/lib/content";
import { jsonLdString } from "@/lib/seo";
import { ThemeProvider } from "@/components/site/theme-provider";
import { SiteNav } from "@/components/site/site-nav";
import { SiteFooter } from "@/components/site/footer";
import { Tracker } from "@/components/site/tracker";

/** Safety net so scheduled articles appear even when nothing is edited. Admin edits revalidate immediately. */
export const revalidate = 600;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return {
    metadataBase: new URL(s.siteUrl),
    icons: { icon: "/icon.svg" },
    verification: {
      google: s.googleVerification ?? undefined,
      yandex: s.yandexVerification ?? undefined,
      other: s.bingVerification ? { "msvalidate.01": s.bingVerification } : undefined,
    },
  };
}

export const viewport: Viewport = {
  themeColor: [{ media: "(prefers-color-scheme: light)", color: "#f4f4f5" }, { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" }],
};

export default async function SiteLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [settings, nav, t] = await Promise.all([getSettings(), getNav("header"), getT(locale)]);
  const brand = /^#[0-9a-f]{6}$/i.test(settings.primaryColor) ? settings.primaryColor : "#c8364a";

  return (
    <html lang={locale} dir={dir(locale)} suppressHydrationWarning style={{ ["--brand" as string]: brand }}
      className={`${inter.variable} ${plexArabic.variable} ${signatureLatin.variable} ${signatureArabic.variable}`}>
      <body>
        <a href="#main" className="sr-only">{t("common.skip")}</a>
        <ThemeProvider defaultTheme={settings.defaultTheme}>
          <SiteNav
            locale={locale}
            brand={pick(settings, "brandName", locale)}
            role={pick(settings, "role", locale)}
            logoText={settings.logoText}
            items={nav.map((n) => ({ href: n.href, label: pick(n, "label", locale) }))}
            labels={{ home: t("common.home"), menu: t("common.menu"), letsTalk: t("common.letsTalk"), switchLang: t("common.switchLang"), light: t("common.themeLight"), dark: t("common.themeDark") }}
          />
          <main id="main">{children}</main>
          <SiteFooter locale={locale} />
        </ThemeProvider>
        {settings.globalJsonLd ? (
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(settings.globalJsonLd) }} />
        ) : null}
        {settings.firstPartyAnalytics ? <Suspense><Tracker /></Suspense> : null}
        {settings.ga4MeasurementId && /^G-[A-Z0-9]+$/.test(settings.ga4MeasurementId) ? (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${settings.ga4MeasurementId}`} strategy="afterInteractive" />
            <Script id="ga4" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${settings.ga4MeasurementId}',{anonymize_ip:true});`}
            </Script>
          </>
        ) : null}
      </body>
    </html>
  );
}
