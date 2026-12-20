import type { ReactNode } from "react";
import { requireAdmin } from "@/lib/admin";
import { db } from "@/lib/db";
import { AdminSidebar } from "@/components/admin/sidebar";
import { logout } from "../_actions/site";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: ReactNode }) {
  await requireAdmin();
  const unread = await db.contactInquiry.count({ where: { isRead: false } });
  return (
    <div className="admin">
      <AdminSidebar
        unread={unread}
        signOut={<form action={logout}><button className="btn btn-sm w-full" style={{ background: "transparent", color: "#c3c6c8", borderColor: "#ffffff22" }}>Sign out</button></form>}
      />
      <main className="admin-main">{children}</main>
    </div>
  );
}
