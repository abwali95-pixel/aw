import Link from "next/link";
import { db } from "@/lib/db";
import { createPost } from "../../_actions/records";

export default async function BlogAdmin() {
  const posts = await db.blogPost.findMany({ where: { deletedAt: null }, orderBy: [{ publishedAt: { sort: "desc", nulls: "first" } }, { createdAt: "desc" }] });
  const now = new Date();
  const status = (p: (typeof posts)[number]) => !p.published ? "draft" : p.publishedAt && p.publishedAt > now ? "scheduled" : "published";
  return (
    <>
      <div className="admin-top">
        <div className="grid gap-1"><h1>Blog</h1><p>Write in Arabic and English, schedule, and set each article’s SEO.</p></div>
        <form action={createPost}><button className="btn btn-primary">New article</button></form>
      </div>
      <section className="panel">
        <div className="table-wrap">
          <table className="tbl">
            <thead><tr><th>Article</th><th>Category</th><th>Status</th><th>Date</th><th /></tr></thead>
            <tbody>{posts.map((p) => (
              <tr key={p.id}>
                <td><b>{p.titleEn}</b><br /><span className="mut" dir="rtl">{p.titleAr}</span></td>
                <td className="mut">{p.categoryEn}</td>
                <td><span className={`badge-soft ${status(p) === "published" ? "badge-green" : ""}`}>{status(p)}</span></td>
                <td className="whitespace-nowrap">{p.publishedAt?.toLocaleDateString("en-GB") ?? "—"}</td>
                <td className="inline"><Link href={`/admin/blog/${p.id}`} className="btn btn-sm">Edit</Link><Link href={`/admin/seo/edit?post=${p.id}`} className="btn btn-sm">SEO</Link></td>
              </tr>
            ))}</tbody>
          </table>
          {!posts.length ? <p className="mut p-3">No articles yet.</p> : null}
        </div>
      </section>
    </>
  );
}
