import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { BlogEditor } from "@/components/admin/blog-editor";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { deletePost, savePost } from "../../../_actions/records";

export default async function EditPost({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const post = await db.blogPost.findFirst({ where: { id, deletedAt: null } });
  if (!post) notFound();
  const now = new Date();
  const status = !post.published ? "draft" : post.publishedAt && post.publishedAt > now ? "scheduled" : "published";
  return (
    <>
      <div className="admin-top">
        <div className="grid gap-1"><Link href="/admin/blog" className="link text-sm">← Blog</Link><h1>{post.titleEn}</h1></div>
        <div className="inline">
          <Link href={`/admin/seo/edit?post=${post.id}`} className="btn">SEO for this article</Link>
          {post.published ? <a href={`/en/blog/${post.slug}`} className="btn" target="_blank" rel="noopener">View</a> : null}
          <ConfirmButton action={deletePost.bind(null, post.id)} label="Delete" confirmText="Delete this article? It will disappear from the site." />
        </div>
      </div>
      <BlogEditor
        action={savePost.bind(null, post.id)}
        initial={{
          slug: post.slug, titleAr: post.titleAr, titleEn: post.titleEn, excerptAr: post.excerptAr, excerptEn: post.excerptEn,
          contentAr: post.contentAr, contentEn: post.contentEn, categoryAr: post.categoryAr, categoryEn: post.categoryEn,
          coverImage: post.coverImage, coverAltAr: post.coverAltAr ?? "", coverAltEn: post.coverAltEn ?? "", status,
          publishedAt: (post.publishedAt ?? now).toISOString().slice(0, 16),
        }}
      />
    </>
  );
}
