/* eslint-disable @next/next/no-img-element -- uploaded images can live on any storage host */
import { db } from "@/lib/db";
import { ActionForm } from "@/components/admin/form";
import { CopyButton } from "@/components/admin/copy-button";
import { deleteMedia, uploadMedia } from "../../_actions/site";

export default async function MediaPage() {
  const assets = await db.mediaAsset.findMany({ orderBy: { createdAt: "desc" }, take: 300 });
  return (
    <>
      <div className="admin-top"><div className="grid gap-1"><h1>Media library</h1><p>Upload images and files, then copy their link into any field (share images, blog covers, templates).</p></div></div>
      <section className="panel">
        <ActionForm action={uploadMedia} submitLabel="Upload" resetOnSuccess>
          <label className="field" htmlFor="files">Files (images, PDF, Excel, Word, PowerPoint, ZIP, CSV; up to 15 MB each)<input id="files" name="files" type="file" multiple className="input" required /></label>
          <div className="bi">
            <label className="field" htmlFor="altAr">Image description in Arabic (for screen readers and SEO)<input id="altAr" name="altAr" className="input" dir="rtl" /></label>
            <label className="field" htmlFor="altEn">Image description in English<input id="altEn" name="altEn" className="input" /></label>
          </div>
        </ActionForm>
      </section>
      <div className="thumbs">
        {assets.map((a) => (
          <div key={a.id}>
            <div className="pv">{a.mimeType.startsWith("image/") ? <img src={a.url} alt={a.altEn ?? ""} className="h-full w-full object-cover" /> : a.mimeType.split("/").pop()}</div>
            <div className="meta">
              <span className="truncate" title={a.fileName}>{a.fileName}</span>
              <span className="mut">{(a.sizeBytes / 1024).toFixed(0)} KB</span>
              <div className="inline"><CopyButton text={a.url} />
                <form action={deleteMedia.bind(null, a.id)}><button className="btn btn-sm">Remove</button></form>
              </div>
            </div>
          </div>
        ))}
        {!assets.length ? <p className="mut">Nothing uploaded yet.</p> : null}
      </div>
    </>
  );
}
