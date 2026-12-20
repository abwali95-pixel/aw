import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getCollection, scopeWhere } from "@/lib/admin/collections";
import { CollectionEditor } from "@/components/admin/collection-editor";

type Row = Record<string, unknown> & { id: string };

export default async function CollectionPage({ params }: { params: Promise<{ collection: string }> }) {
  const { collection } = await params;
  const def = getCollection(collection);
  if (!def) notFound();
  const model = db[def.model] as unknown as { findMany(args: object): Promise<Row[]> };
  const rows = await model.findMany({ where: scopeWhere(def), orderBy: def.sortable ? { sortOrder: "asc" } : { createdAt: "desc" } });
  return (
    <>
      <div className="admin-top">
        <div className="grid gap-1"><Link href={def.section === "SEO" ? "/admin/seo" : "/admin/content"} className="link text-sm">← {def.section === "SEO" ? "SEO center" : "Page content"}</Link><h1>{def.title}</h1><p>{def.description}</p></div>
      </div>
      <CollectionEditor def={def} rows={rows} />
    </>
  );
}
