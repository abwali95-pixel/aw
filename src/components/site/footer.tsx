import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { getNav, getSettings, getSocials, getT } from "@/lib/content";
import { localeHref, pick, type Locale } from "@/lib/i18n";

export async function SiteFooter({ locale }: { locale: Locale }) {
  const [settings, nav, socials, t] = await Promise.all([getSettings(), getNav("footer"), getSocials(), getT(locale)]);
  const half = Math.ceil(nav.length / 2);
  return (
    <footer className="site-footer">
      <div className="band footer-grid">
        <div className="footer-brand">
          <Link href={localeHref(locale, "/")} className="logo">
            <i>{settings.logoText}</i>
            <span><b>{pick(settings, "brandName", locale)}</b></span>
          </Link>
          <p className="mut">{t("footer.tagline")}</p>
          <SocialRow socials={socials.filter((s) => s.showInFooter)} locale={locale} />
        </div>
        {[nav.slice(0, half), nav.slice(half)].map((col, i) => (
          <div key={i} className="footer-col">
            {col.map((item) => (
              <Link key={item.id} href={localeHref(locale, item.href)}>{pick(item, "label", locale)}</Link>
            ))}
          </div>
        ))}
      </div>
      <div className="band footer-base">
        <span>© {new Date().getFullYear()} {pick(settings, "brandName", locale)}. {t("footer.rights")}</span>
      </div>
    </footer>
  );
}

export function SocialRow({ socials, locale }: { socials: { id: string; platform: string; url: string; labelAr: string; labelEn: string }[]; locale: Locale }) {
  return (
    <div className="social-row">
      {socials.map((s) => (
        <a key={s.id} href={s.url} aria-label={pick(s, "label", locale)} title={pick(s, "label", locale)} target={s.url.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer">
          <Icon name={s.platform} />
        </a>
      ))}
    </div>
  );
}
