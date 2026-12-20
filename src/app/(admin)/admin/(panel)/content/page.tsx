import Link from "next/link";
import { COLLECTIONS } from "@/lib/admin/collections";

const EXTRA = [
  { href: "/admin/content/text", title: "Text & labels", description: "Every heading, paragraph, button and form label on the site, in Arabic and English.", section: "Site-wide" },
  { href: "/admin/profile", title: "Profile, photo & CV", description: "Name, role, portrait, CV file, availability, brand colour and default theme.", section: "Site-wide" },
  { href: "/admin/assessments", title: "Assessments", description: "Questions, options, points and level thresholds.", section: "Services" },
  { href: "/admin/blog", title: "Blog articles", description: "Write, schedule and publish articles with their SEO.", section: "Blog" },
];

export default function ContentIndex() {
  const sections = ["Site-wide", "Home", "About", "Services", "Tools hub", "Blog"];
  const cards = [
    ...EXTRA,
    ...COLLECTIONS.filter((c) => c.section !== "SEO").map((c) => ({ href: `/admin/content/${c.key}`, title: c.title, description: c.description, section: c.section as string })),
  ];
  return (
    <>
      <div className="admin-top"><div className="grid gap-1"><h1>Page content</h1><p>Everything visitors see is editable here. Changes show on the site as soon as you save.</p></div></div>
      {sections.map((s) => {
        const items = cards.filter((c) => c.section === s);
        return items.length ? (
          <section key={s} className="grid gap-3">
            <h2>{s}</h2>
            <div className="grid-3">{items.map((c) => <Link key={c.href} href={c.href} className="card"><h3>{c.title}</h3><p className="mut text-sm">{c.description}</p></Link>)}</div>
          </section>
        ) : null;
      })}
    </>
  );
}
