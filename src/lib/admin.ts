import "server-only";
import { redirect } from "next/navigation";
import { auth } from "@/auth";

/** Every admin server action and route starts here. */
export async function requireAdmin(): Promise<{ email: string }> {
  const session = await auth();
  const email = session?.user?.email;
  if (!email) redirect("/admin/login");
  return { email };
}

export type ActionState = { ok: boolean; message: string } | null;
