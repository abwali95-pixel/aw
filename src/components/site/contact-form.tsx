"use client";
import { useActionState } from "react";
import { submitInquiry, type FormState } from "@/app/(site)/actions";
import { Icon } from "@/components/ui/icon";

export type ContactLabels = {
  fullName: string; email: string; phone: string; organization: string; message: string;
  send: string; sending: string; sent: string; error: string;
};

export function ContactForm({ locale, category, labels, prompt, showPhone = true, idPrefix = "cf" }: {
  locale: string; category: string; labels: ContactLabels; prompt?: string; showPhone?: boolean; idPrefix?: string;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(submitInquiry, null);
  if (state?.ok) return <p className="notice notice-ok" role="status">{labels.sent}</p>;
  return (
    <form action={action} className="grid gap-3">
      <input type="hidden" name="category" value={category} />
      <input type="hidden" name="locale" value={locale} />
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="sr-only" aria-hidden="true" />
      <label className="field" htmlFor={`${idPrefix}-name`}><span>{labels.fullName} <i>*</i></span>
        <input id={`${idPrefix}-name`} name="fullName" className="input" required maxLength={120} autoComplete="name" />
      </label>
      <label className="field" htmlFor={`${idPrefix}-email`}><span>{labels.email} <i>*</i></span>
        <input id={`${idPrefix}-email`} name="email" type="email" dir="ltr" className="input" required maxLength={200} autoComplete="email" />
      </label>
      {showPhone ? (
        <label className="field" htmlFor={`${idPrefix}-phone`}>{labels.phone}
          <input id={`${idPrefix}-phone`} name="phone" type="tel" dir="ltr" className="input" maxLength={40} autoComplete="tel" />
        </label>
      ) : null}
      <label className="field" htmlFor={`${idPrefix}-org`}>{labels.organization}
        <input id={`${idPrefix}-org`} name="organization" className="input" maxLength={160} autoComplete="organization" />
      </label>
      <label className="field" htmlFor={`${idPrefix}-msg`}><span>{prompt || labels.message} <i>*</i></span>
        <textarea id={`${idPrefix}-msg`} name="message" className="input" required maxLength={4000} />
      </label>
      {state && !state.ok ? <p className="notice notice-err" role="alert">{labels.error}</p> : null}
      <button className="btn btn-primary" disabled={pending}>
        {pending ? labels.sending : labels.send} <Icon name="arrow" className="flip" />
      </button>
    </form>
  );
}
