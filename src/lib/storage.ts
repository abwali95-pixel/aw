import "server-only";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";

const MAX_BYTES = 15 * 1024 * 1024;

const ALLOWED: Record<string, string> = {
  "application/pdf": "pdf",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/svg+xml": "svg",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "xlsx",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": "pptx",
  "application/zip": "zip",
  "text/csv": "csv",
};

export type StoredFile = { url: string; fileName: string; mimeType: string; sizeBytes: number };

export class UploadError extends Error {}

/**
 * Stores an uploaded file. Uses Supabase Storage when SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set,
 * otherwise writes to ./public/uploads (local development only: serverless hosts don't keep these files).
 */
export async function storeFile(file: File, folder: "cv" | "images" | "files"): Promise<StoredFile> {
  const ext = ALLOWED[file.type];
  if (!ext) throw new UploadError(`File type not allowed: ${file.type || "unknown"}`);
  if (file.size > MAX_BYTES) throw new UploadError("File is larger than 15 MB");
  if (file.size === 0) throw new UploadError("File is empty");

  const safeBase = file.name.replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9-_]+/g, "-").slice(0, 60) || "file";
  const key = `${folder}/${Date.now()}-${randomUUID().slice(0, 8)}-${safeBase}.${ext}`;
  const bytes = Buffer.from(await file.arrayBuffer());

  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const bucket = process.env.SUPABASE_STORAGE_BUCKET ?? "public";

  if (supabaseUrl && serviceKey) {
    const res = await fetch(`${supabaseUrl}/storage/v1/object/${bucket}/${key}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${serviceKey}`, "Content-Type": file.type, "x-upsert": "false" },
      body: bytes,
    });
    if (!res.ok) throw new UploadError(`Storage upload failed (${res.status})`);
    return { url: `${supabaseUrl}/storage/v1/object/public/${bucket}/${key}`, fileName: file.name, mimeType: file.type, sizeBytes: file.size };
  }

  const target = path.join(process.cwd(), "public", "uploads", key);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, bytes);
  return { url: `/uploads/${key}`, fileName: file.name, mimeType: file.type, sizeBytes: file.size };
}
