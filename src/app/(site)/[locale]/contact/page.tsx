import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContactOrbit, type OrbitNode } from "@/components/site/contact-orbit";
import { getInquiryCategories, getSettings, getSocials, getT } from "@/lib/content";
import { isLocale, pick } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { contactLabels } from "@/lib/labels";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? buildMetadata({ locale, path: "/contact" }) : {};
}

export default async function ContactPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [t, settings, categories, socials] = await Promise.all([getT(locale), getSettings(), getInquiryCategories(), getSocials()]);

  // Interleave enquiry topics with channels so the filled nodes spread around the ring.
  const asks: OrbitNode[] = categories.filter((c) => c.showInOrbit).map((c) => ({ kind: "ask", id: c.id, icon: c.icon, label: pick(c, "label", locale), code: c.code, prompt: pick(c, "prompt", locale) }));
  const links: OrbitNode[] = socials.filter((s) => s.showInOrbit).map((s) => ({ kind: "link", id: s.id, icon: s.platform, label: pick(s, "label", locale), href: s.url }));
  const nodes: OrbitNode[] = [];
  const step = asks.length ? Math.max(1, Math.round(links.length / asks.length)) : 0;
  let li = 0;
  for (const ask of asks) { nodes.push(ask); for (let k = 0; k < step && li < links.length; k++) nodes.push(links[li++]); }
  while (li < links.length) nodes.push(links[li++]);

  return (
    <section className="band orbit-wrap">
      <div className="mx-auto grid max-w-3xl gap-4 text-center">
        <h1>{t("contact.title")}</h1>
        <p className="lead mx-auto">{t("contact.lead")}</p>
      </div>
      <ContactOrbit nodes={nodes} photoUrl={settings.photoUrl} photoAlt={pick(settings, "brandName", locale)} locale={locale} labels={contactLabels(t)} closeLabel={t("common.close")} />
      <p className="mut mt-6 text-center text-sm">{t("contact.reply")}{settings.contactEmail ? <> · <a href={`mailto:${settings.contactEmail}`} dir="ltr">{settings.contactEmail}</a></> : null}</p>
    </section>
  );
}
