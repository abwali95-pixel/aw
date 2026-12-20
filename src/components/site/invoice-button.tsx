"use client";
import { useActionState, useRef } from "react";
import { submitInvoiceRequest, type FormState } from "@/app/(site)/actions";

type Labels = { request: string; fullName: string; company: string; email: string; whatsapp: string; notes: string; send: string; sending: string; sent: string; error: string; close: string };

export function InvoiceButton({ itemId, itemTitle, locale, labels }: { itemId: string; itemTitle: string; locale: string; labels: Labels }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [state, action, pending] = useActionState<FormState, FormData>(submitInvoiceRequest, null);
  return (
    <>
      <button type="button" className="btn btn-primary" onClick={() => ref.current?.showModal()}>{labels.request}</button>
      <dialog ref={ref} className="modal" aria-labelledby={`inv-${itemId}`}>
        <div className="grid gap-3">
          <h2 id={`inv-${itemId}`} className="text-2xl">{labels.request}</h2>
          <p className="mut">{itemTitle}</p>
          {state?.ok ? <p className="notice notice-ok" role="status">{labels.sent}</p> : (
            <form action={action} className="grid gap-3">
              <input type="hidden" name="itemId" value={itemId} />
              <input type="hidden" name="locale" value={locale} />
              <input type="text" name="website" tabIndex={-1} autoComplete="off" className="sr-only" aria-hidden="true" />
              {([["fullName", labels.fullName, "text", "name"], ["companyName", labels.company, "text", "organization"], ["email", labels.email, "email", "email"], ["whatsapp", labels.whatsapp, "tel", "tel"]] as const).map(([name, label, type, ac]) => (
                <label key={name} className="field" htmlFor={`inv-${itemId}-${name}`}><span>{label} <i>*</i></span>
                  <input id={`inv-${itemId}-${name}`} name={name} type={type} className="input" required autoComplete={ac} dir={type === "text" ? undefined : "ltr"} />
                </label>
              ))}
              <label className="field" htmlFor={`inv-${itemId}-notes`}>{labels.notes}<textarea id={`inv-${itemId}-notes`} name="notes" className="input" /></label>
              {state && !state.ok ? <p className="notice notice-err" role="alert">{labels.error}</p> : null}
              <button className="btn btn-primary" disabled={pending}>{pending ? labels.sending : labels.send}</button>
            </form>
          )}
          <button type="button" className="btn btn-sm" onClick={() => ref.current?.close()}>{labels.close}</button>
        </div>
      </dialog>
    </>
  );
}
