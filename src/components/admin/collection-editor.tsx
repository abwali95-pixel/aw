"use client";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { ActionForm, Bilingual } from "@/components/admin/form";
import { saveCollectionItem, deleteCollectionItem, moveCollectionItem } from "@/app/(admin)/admin/_actions/collections";
import type { CollectionDef, FieldDef } from "@/lib/admin/collections";
import { ICON_NAMES } from "@/components/ui/icon";

type Row = Record<string, unknown> & { id: string };

const asText = (v: unknown) => (v === null || v === undefined ? "" : Array.isArray(v) ? v.join("\n") : String(v));

function FieldInput({ field, row, idp }: { field: FieldDef; row: Row | null; idp: string }) {
  const id = `${idp}-${field.name}`;
  if (field.bilingual) {
    return (
      <Bilingual
        name={field.name}
        idPrefix={`${idp}-`}
        label={field.label}
        defaults={{ ar: asText(row?.[`${field.name}Ar`]), en: asText(row?.[`${field.name}En`]) }}
        textarea={field.type === "textarea" || field.type === "list"}
        required={field.required}
        rows={field.type === "list" ? 5 : 3}
      />
    );
  }
  const value = row?.[field.name];
  switch (field.type) {
    case "boolean":
      return <label className="field ck inline" htmlFor={id}><input id={id} name={field.name} type="checkbox" defaultChecked={row ? Boolean(value) : true} style={{ width: 20, height: 20, accentColor: "var(--brand)" }} /> {field.label}</label>;
    case "select":
      return (
        <label className="field" htmlFor={id}>{field.label}
          <select id={id} name={field.name} className="input" defaultValue={asText(value) || field.options?.[0]?.value}>
            {field.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </label>
      );
    case "icon":
      return (
        <label className="field" htmlFor={id}>{field.label}
          <select id={id} name={field.name} className="input" defaultValue={asText(value) || "chart"}>
            {ICON_NAMES.map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
      );
    case "file":
      return (
        <div className="grid gap-2">
          <label className="field" htmlFor={id}>{field.label} (current link)<input id={id} name={field.name} className="input" dir="ltr" defaultValue={asText(value)} /></label>
          <label className="field" htmlFor={`${id}-up`}>Or upload a new file<input id={`${id}-up`} name={`${field.name}__file`} type="file" className="input" /></label>
        </div>
      );
    case "textarea":
    case "list":
      return <label className="field" htmlFor={id}>{field.label}<textarea id={id} name={field.name} className="input" defaultValue={asText(value)} required={field.required} dir={field.ltr ? "ltr" : undefined} /></label>;
    default:
      return <label className="field" htmlFor={id}>{field.label}<input id={id} name={field.name} type={field.type === "number" ? "number" : "text"} className="input" defaultValue={asText(value)} required={field.required} dir={field.ltr || field.type === "url" ? "ltr" : undefined} /></label>;
  }
}

export function CollectionEditor({ def, rows }: { def: CollectionDef; rows: Row[] }) {
  const visibleKey = def.fields.find((f) => f.type === "boolean")?.name;
  return (
    <div className="grid gap-3">
      {rows.map((row, i) => (
        <details key={row.id} className={`item ${visibleKey && row[visibleKey] === false ? "hidden-row" : ""}`}>
          <summary>
            <span className="truncate">{asText(row[def.itemTitle]) || "(untitled)"}</span>
            <span className="inline" onClick={(e) => e.preventDefault()}>
              {visibleKey && row[visibleKey] === false ? <span className="badge-soft">hidden</span> : null}
              {def.sortable ? (
                <>
                  <form action={moveCollectionItem.bind(null, def.key, row.id, -1)}><button className="btn btn-icon btn-sm" aria-label="Move up" disabled={i === 0}><ArrowUp size={16} /></button></form>
                  <form action={moveCollectionItem.bind(null, def.key, row.id, 1)}><button className="btn btn-icon btn-sm" aria-label="Move down" disabled={i === rows.length - 1}><ArrowDown size={16} /></button></form>
                </>
              ) : null}
              <form action={deleteCollectionItem.bind(null, def.key, row.id)} onSubmit={(e) => { if (!confirm("Delete this item? This can’t be undone.")) e.preventDefault(); }}>
                <button className="btn btn-icon btn-sm" aria-label="Delete"><Trash2 size={16} /></button>
              </form>
            </span>
          </summary>
          <div className="body">
            <ActionForm action={saveCollectionItem.bind(null, def.key, row.id)}>
              {def.fields.map((f) => <FieldInput key={f.name} field={f} row={row} idp={row.id} />)}
            </ActionForm>
          </div>
        </details>
      ))}
      <details className="item">
        <summary><span className="inline"><Plus size={18} /> Add new</span></summary>
        <div className="body">
          <ActionForm action={saveCollectionItem.bind(null, def.key, null)} submitLabel="Add" resetOnSuccess>
            {def.fields.map((f) => <FieldInput key={f.name} field={f} row={null} idp="new" />)}
          </ActionForm>
        </div>
      </details>
    </div>
  );
}
