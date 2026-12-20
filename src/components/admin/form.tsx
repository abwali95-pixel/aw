"use client";
import { useActionState, useEffect, useRef, useState, type ReactNode } from "react";
import type { ActionState } from "@/lib/admin";

/** A form bound to a server action, with a saving state and a short-lived status toast. */
export function ActionForm({ action, children, className, submitLabel = "Save", extraButtons, resetOnSuccess = false }: {
  action: (prev: ActionState, form: FormData) => Promise<ActionState>;
  children: ReactNode;
  className?: string;
  submitLabel?: string;
  extraButtons?: ReactNode;
  resetOnSuccess?: boolean;
}) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(action, null);
  const [show, setShow] = useState(false);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (!state) return;
    if (state.ok && resetOnSuccess) ref.current?.reset();
    setShow(true);
    const t = setTimeout(() => setShow(false), 4000);
    return () => clearTimeout(t);
  }, [state, resetOnSuccess]);
  return (
    <form ref={ref} action={formAction} className={className ?? "form-grid"}>
      {children}
      <div className="inline">
        <button className="btn btn-primary" disabled={pending}>{pending ? "Saving…" : submitLabel}</button>
        {extraButtons}
        {state && !state.ok ? <span className="notice notice-err" role="alert">{state.message}</span> : null}
      </div>
      {show && state?.ok ? <div className="toast" role="status">{state.message}</div> : null}
    </form>
  );
}

/** Arabic and English inputs side by side for one bilingual field. */
export function Bilingual({ name, label, defaults, textarea, required, rows, maxChars, idPrefix = "" }: {
  name: string; label: string; defaults: { ar?: string | null; en?: string | null }; textarea?: boolean; required?: boolean; rows?: number; maxChars?: number; idPrefix?: string;
}) {
  const cell = (lang: "Ar" | "En") => {
    const id = `${idPrefix}${name}${lang}`;
    const props = { id, name: `${name}${lang}`, defaultValue: (lang === "Ar" ? defaults.ar : defaults.en) ?? "", className: "input", required, dir: lang === "Ar" ? "rtl" : "ltr", lang: lang === "Ar" ? "ar" : "en", maxLength: maxChars };
    return (
      <label className="field" htmlFor={id}>
        <span className="tag">{lang === "Ar" ? "العربية" : "English"}</span>
        {textarea ? <textarea {...props} rows={rows ?? 4} /> : <input {...props} />}
      </label>
    );
  };
  return (
    <fieldset className="grid gap-1.5" style={{ border: 0, padding: 0, margin: 0 }}>
      <legend className="mb-1.5 text-sm font-semibold">{label}{required ? <i style={{ color: "var(--rt)", fontStyle: "normal" }}> *</i> : null}</legend>
      <div className="bi">{cell("Ar")}{cell("En")}</div>
    </fieldset>
  );
}

export function Field({ label, name, defaultValue, type = "text", ltr, help, required, placeholder }: {
  label: string; name: string; defaultValue?: string | number | null; type?: string; ltr?: boolean; help?: string; required?: boolean; placeholder?: string;
}) {
  return (
    <label className="field" htmlFor={name}>{label}{required ? <i> *</i> : null}
      <input id={name} name={name} type={type} defaultValue={defaultValue ?? ""} className="input" dir={ltr ? "ltr" : undefined} required={required} placeholder={placeholder} />
      {help ? <span className="counter">{help}</span> : null}
    </label>
  );
}
