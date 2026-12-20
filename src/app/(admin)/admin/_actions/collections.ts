"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin, type ActionState } from "@/lib/admin";
import { columnsOf, getCollection, scopeWhere, type CollectionDef } from "@/lib/admin/collections";
import { storeFile, UploadError } from "@/lib/storage";

type Row = Record<string, unknown> & { id: string };
type Delegate = {
  findMany(args?: object): Promise<Row[]>;
  findFirst(args?: object): Promise<Row | null>;
  create(args: { data: Record<string, unknown> }): Promise<Row>;
  update(args: { where: { id: string }; data: Record<string, unknown> }): Promise<Row>;
  delete(args: { where: { id: string } }): Promise<Row>;
  aggregate(args: object): Promise<{ _max: { sortOrder: number | null } }>;
};

function delegate(def: CollectionDef): Delegate {
  return db[def.model] as unknown as Delegate;
}

const URLISH = /^(https?:\/\/|mailto:|tel:|\/)/i;

async function parseItem(def: CollectionDef, form: FormData): Promise<Record<string, unknown>> {
  const data: Record<string, unknown> = {};
  for (const field of def.fields) {
    for (const col of columnsOf(field)) {
      const raw = form.get(col);
      const text = typeof raw === "string" ? raw.trim() : "";
      switch (field.type) {
        case "boolean":
          data[col] = raw === "on";
          break;
        case "number": {
          if (!text) { if (field.required) throw new Error(`${field.label} is required.`); data[col] = null; break; }
          const n = Number(text);
          if (!Number.isFinite(n)) throw new Error(`${field.label} must be a number.`);
          data[col] = Math.round(n);
          break;
        }
        case "list":
          data[col] = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).slice(0, 50);
          break;
        case "file": {
          const upload = form.get(`${col}__file`);
          if (upload instanceof File && upload.size > 0) data[col] = (await storeFile(upload, "files")).url;
          else data[col] = text || null;
          break;
        }
        default: {
          if (text.length > 5000) throw new Error(`${field.label} is too long.`);
          if (!text && field.required) throw new Error(`${field.label}${field.bilingual ? (col.endsWith("Ar") ? " (Arabic)" : " (English)") : ""} is required.`);
          if (text && field.type === "url" && !URLISH.test(text)) throw new Error(`${field.label} must start with https://, mailto:, tel: or /.`);
          data[col] = text || null;
        }
      }
    }
  }
  return data;
}

function refresh(def: CollectionDef) {
  revalidatePath("/", "layout");
  revalidatePath(`/admin/content/${def.key}`);
}

export async function saveCollectionItem(key: string, id: string | null, _prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const def = getCollection(key);
  if (!def) return { ok: false, message: "Unknown list." };
  try {
    const data = await parseItem(def, form);
    const model = delegate(def);
    if (id) {
      await model.update({ where: { id }, data });
    } else {
      const extra: Record<string, unknown> = { ...(def.scope ?? {}) };
      if (def.sortable) {
        const max = await model.aggregate({ where: scopeWhere(def), _max: { sortOrder: true } });
        extra.sortOrder = (max._max.sortOrder ?? -1) + 1;
      }
      await model.create({ data: { ...extra, ...data } });
    }
    refresh(def);
    return { ok: true, message: id ? "Saved." : "Added." };
  } catch (error) {
    if (error instanceof UploadError) return { ok: false, message: error.message };
    const msg = error instanceof Error ? error.message : "Could not save.";
    return { ok: false, message: /Unique constraint/i.test(msg) ? "That value is already used by another item." : msg };
  }
}

export async function deleteCollectionItem(key: string, id: string): Promise<void> {
  await requireAdmin();
  const def = getCollection(key);
  if (!def) return;
  const model = delegate(def);
  if (def.softDelete) await model.update({ where: { id }, data: { deletedAt: new Date(), isPublished: false } });
  else await model.delete({ where: { id } });
  refresh(def);
}

export async function moveCollectionItem(key: string, id: string, direction: -1 | 1): Promise<void> {
  await requireAdmin();
  const def = getCollection(key);
  if (!def?.sortable) return;
  const model = delegate(def);
  const rows = await model.findMany({ where: scopeWhere(def), orderBy: { sortOrder: "asc" }, select: { id: true } });
  const index = rows.findIndex((r) => r.id === id);
  const swap = index + direction;
  if (index < 0 || swap < 0 || swap >= rows.length) return;
  const order = rows.map((r) => r.id);
  [order[index], order[swap]] = [order[swap], order[index]];
  await db.$transaction(async (tx) => {
    const txModel = tx[def.model] as unknown as Delegate;
    for (const [i, rowId] of order.entries()) await txModel.update({ where: { id: rowId }, data: { sortOrder: i } });
  });
  refresh(def);
}
