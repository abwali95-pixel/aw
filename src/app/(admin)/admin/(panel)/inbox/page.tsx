import Link from "next/link";
import { db } from "@/lib/db";
import { deleteInquiry, toggleInquiryRead } from "../../_actions/records";
import { ConfirmButton } from "@/components/admin/confirm-button";

export default async function InboxPage({ searchParams }: { searchParams: Promise<{ filter?: string; topic?: string }> }) {
  const { filter, topic } = await searchParams;
  const [messages, topics] = await Promise.all([
    db.contactInquiry.findMany({
      where: { ...(filter === "unread" ? { isRead: false } : {}), ...(topic ? { category: topic } : {}) },
      orderBy: { createdAt: "desc" }, take: 200,
    }),
    db.inquiryCategory.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);
  const topicName = (code: string) => topics.find((t) => t.code === code)?.labelEn ?? code;
  const q = (p: Record<string, string | undefined>) => `/admin/inbox?${new URLSearchParams(Object.entries({ filter, topic, ...p }).filter(([, v]) => v) as [string, string][])}`;

  return (
    <>
      <div className="admin-top"><div className="grid gap-1"><h1>Inbox</h1><p>Messages from the Contact Orbit and the home page form.</p></div></div>
      <div className="tabs">
        <Link href={q({ filter: undefined })} className="btn btn-sm" aria-pressed={!filter}>All</Link>
        <Link href={q({ filter: "unread" })} className="btn btn-sm" aria-pressed={filter === "unread"}>Unread</Link>
        <span className="mx-2" />
        <Link href={q({ topic: undefined })} className="btn btn-sm" aria-pressed={!topic}>All topics</Link>
        {topics.map((t) => <Link key={t.code} href={q({ topic: t.code })} className="btn btn-sm" aria-pressed={topic === t.code}>{t.labelEn}</Link>)}
      </div>
      <div className="grid gap-3">
        {messages.map((m) => (
          <article key={m.id} className="panel" style={m.isRead ? undefined : { borderColor: "var(--brand)" }}>
            <div className="panel-title">
              <div className="inline"><b>{m.fullName}</b><span className={`badge-soft ${m.isRead ? "" : "badge-red"}`}>{m.isRead ? "Read" : "New"}</span><span className="badge-soft">{topicName(m.category)}</span><span className="badge-soft">{m.locale.toUpperCase()}</span></div>
              <span className="counter">{m.createdAt.toLocaleString("en-GB")}</span>
            </div>
            <p dir="auto" style={{ whiteSpace: "pre-wrap", maxWidth: "none" }}>{m.message}</p>
            <div className="inline text-sm mut">
              <a href={`mailto:${m.email}`} className="link">{m.email}</a>
              {m.phone ? <a href={`https://wa.me/${m.phone.replace(/\D/g, "")}`} className="link" target="_blank" rel="noopener">{m.phone}</a> : null}
              {m.organization ? <span>{m.organization}</span> : null}
            </div>
            <div className="inline">
              <form action={toggleInquiryRead.bind(null, m.id, !m.isRead)}><button className="btn btn-sm">{m.isRead ? "Mark unread" : "Mark read"}</button></form>
              <ConfirmButton action={deleteInquiry.bind(null, m.id)} label="Delete" confirmText="Delete this message for good?" />
            </div>
          </article>
        ))}
        {!messages.length ? <p className="mut">No messages here.</p> : null}
      </div>
    </>
  );
}
