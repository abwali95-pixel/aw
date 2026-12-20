import { notFound, permanentRedirect, redirect } from "next/navigation";
import { db, readOr } from "@/lib/db";

/** Unknown paths: apply an admin-managed redirect if one matches, otherwise show the 404 page. */
export default async function CatchAll({ params }: { params: Promise<{ locale: string; rest: string[] }> }) {
  const { locale, rest } = await params;
  const tail = `/${rest.join("/")}`;
  const candidates = [`/${locale}${tail}`, tail];
  const match = await readOr(() => db.redirect.findFirst({ where: { fromPath: { in: candidates } } }), null);
  if (!match) notFound();
  await readOr(() => db.redirect.update({ where: { id: match.id }, data: { hits: { increment: 1 } } }), null);
  if (match.permanent) permanentRedirect(match.toPath);
  redirect(match.toPath);
}
