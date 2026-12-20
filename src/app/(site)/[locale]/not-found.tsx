import Link from "next/link";
import { headers } from "next/headers";
import { getT } from "@/lib/content";
import { isLocale, localeHref } from "@/lib/i18n";

export default async function NotFound() {
  const h = (await headers()).get("x-locale");
  const locale = isLocale(h) ? h : "ar";
  const t = await getT(locale);
  return (
    <section className="band page-hero">
      <div className="inner">
        <span className="eb">404</span>
        <h1>{t("common.notFoundTitle")}</h1>
        <p className="lead">{t("common.notFoundBody")}</p>
        <div><Link href={localeHref(locale, "/")} className="btn btn-primary">{t("common.backHome")}</Link></div>
      </div>
    </section>
  );
}
