import Link from "next/link";
import { db } from "@/lib/db";
import { setInvoiceStatus } from "../../_actions/records";
import { StatusSelect } from "@/components/admin/status-select";

const STATUSES = ["PENDING", "INVOICED", "PAID", "DELIVERED"] as const;

export default async function HubAdminPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  const valid = STATUSES.find((s) => s === status);
  const [requests, items, counts] = await Promise.all([
    db.invoiceRequest.findMany({ where: valid ? { status: valid } : {}, orderBy: { createdAt: "desc" }, include: { item: true }, take: 300 }),
    db.dataHubItem.findMany({ where: { deletedAt: null }, orderBy: { sortOrder: "asc" } }),
    db.invoiceRequest.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);
  const count = (s: string) => counts.find((c) => c.status === s)?._count._all ?? 0;
  const pipelineValue = requests.filter((r) => r.status !== "DELIVERED").reduce((sum, r) => sum + (r.item.price ?? 0), 0);

  return (
    <>
      <div className="admin-top">
        <div className="grid gap-1"><h1>Tools hub & invoices</h1><p>Invoice requests from the store, and the hub’s templates, products and resources.</p></div>
        <Link href="/admin/content/hub-items" className="btn btn-primary">Edit hub items</Link>
      </div>
      <div className="stats">
        {STATUSES.map((s) => <div key={s} className="stat"><b>{count(s)}</b><span>{s.toLowerCase()}</span></div>)}
        <div className="stat"><b>${pipelineValue.toLocaleString("en-US")}</b><span>open value in this view (listed prices)</span></div>
      </div>
      <section className="panel">
        <div className="panel-title"><h2>Invoice requests</h2>
          <div className="inline">
            <Link href="/admin/hub" className="btn btn-sm" aria-pressed={!valid}>All</Link>
            {STATUSES.map((s) => <Link key={s} href={`/admin/hub?status=${s}`} className="btn btn-sm" aria-pressed={valid === s}>{s.toLowerCase()}</Link>)}
          </div>
        </div>
        <div className="table-wrap">
          <table className="tbl">
            <thead><tr><th>Date</th><th>Product</th><th>Customer</th><th>Contact</th><th>Notes</th><th>Status</th></tr></thead>
            <tbody>
              {requests.map((r) => (
                <tr key={r.id}>
                  <td className="whitespace-nowrap">{r.createdAt.toLocaleDateString("en-GB")}</td>
                  <td>{r.item.titleEn}{r.item.price ? <span className="mut"> · ${r.item.price}</span> : null}</td>
                  <td><b>{r.fullName}</b><br /><span className="mut">{r.companyName}</span></td>
                  <td><a className="link" href={`mailto:${r.email}`}>{r.email}</a><br /><a className="link" href={`https://wa.me/${r.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener">{r.whatsapp}</a></td>
                  <td className="mut" style={{ maxWidth: 260 }}>{r.notes}</td>
                  <td><StatusSelect value={r.status} options={[...STATUSES]} action={setInvoiceStatus.bind(null, r.id)} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          {!requests.length ? <p className="mut p-3">No requests yet.</p> : null}
        </div>
      </section>
      <section className="panel">
        <div className="panel-title"><h2>Hub items</h2><Link href="/admin/content/hub-items" className="link">Edit</Link></div>
        <div className="table-wrap">
          <table className="tbl">
            <thead><tr><th>Item</th><th>Type</th><th>Price</th><th>Downloads</th><th>Status</th></tr></thead>
            <tbody>{items.map((i) => (
              <tr key={i.id}><td>{i.titleEn}</td><td className="mut">{i.type.replace(/_/g, " ").toLowerCase()}</td><td>{i.price ? `$${i.price}` : "—"}</td><td>{i.type === "FREE_TEMPLATE" ? i.downloadCount : "—"}</td>
                <td>{i.isPublished ? <span className="badge-soft badge-green">published</span> : <span className="badge-soft">hidden</span>}{i.type === "FREE_TEMPLATE" && !i.fileUrl ? <span className="badge-soft badge-red ms-1">no file</span> : null}</td></tr>
            ))}</tbody>
          </table>
        </div>
      </section>
    </>
  );
}
