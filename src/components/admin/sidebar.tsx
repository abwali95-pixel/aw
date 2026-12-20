"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { BarChart3, BookOpen, ClipboardCheck, FileText, Gauge, Image as ImageIcon, Inbox, LayoutGrid, Moon, Search, Settings, Store, Sun, Type, UserRound, Users } from "lucide-react";
import type { ReactNode } from "react";

const GROUPS: { label: string; items: { href: string; label: string; icon: ReactNode; exact?: boolean; badge?: "inbox" }[] }[] = [
  { label: "Overview", items: [
    { href: "/admin", label: "Dashboard", icon: <Gauge />, exact: true },
    { href: "/admin/analytics", label: "Analytics", icon: <BarChart3 /> },
    { href: "/admin/inbox", label: "Inbox", icon: <Inbox />, badge: "inbox" },
  ] },
  { label: "Content", items: [
    { href: "/admin/content/text", label: "Text & labels", icon: <Type /> },
    { href: "/admin/content", label: "Page content", icon: <LayoutGrid />, exact: true },
    { href: "/admin/profile", label: "Profile, photo & CV", icon: <UserRound /> },
    { href: "/admin/media", label: "Media library", icon: <ImageIcon /> },
  ] },
  { label: "Products", items: [
    { href: "/admin/assessments", label: "Assessments", icon: <ClipboardCheck />, exact: true },
    { href: "/admin/assessments/submissions", label: "Talent vault", icon: <Users /> },
    { href: "/admin/hub", label: "Tools hub & invoices", icon: <Store /> },
    { href: "/admin/blog", label: "Blog", icon: <BookOpen /> },
  ] },
  { label: "Growth", items: [
    { href: "/admin/seo", label: "SEO center", icon: <Search /> },
    { href: "/admin/settings", label: "Settings", icon: <Settings /> },
  ] },
];

export function AdminSidebar({ unread, signOut }: { unread: number; signOut: ReactNode }) {
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const active = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname === href || (pathname.startsWith(`${href}/`) && !(href === "/admin/assessments" && pathname.startsWith("/admin/assessments/submissions")));

  return (
    <aside className="admin-side" aria-label="Admin navigation">
      <Link href="/admin" className="brand"><i>AW</i> Admin</Link>
      {GROUPS.map((g) => (
        <div key={g.label} className="contents">
          <span className="grp">{g.label}</span>
          {g.items.map((item) => (
            <Link key={item.href} href={item.href} className="nav" aria-current={active(item.href, item.exact) ? "page" : undefined}>
              {item.icon}{item.label}
              {item.badge === "inbox" && unread > 0 ? <span className="badge">{unread}</span> : null}
            </Link>
          ))}
        </div>
      ))}
      <div className="foot">
        <a href="/ar" className="nav" target="_blank" rel="noopener"><FileText />View site</a>
        <button type="button" className="nav btn btn-sm" style={{ background: "transparent", color: "#c3c6c8", borderColor: "#ffffff22" }} onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}>
          {resolvedTheme === "dark" ? <Sun size={16} /> : <Moon size={16} />} Theme
        </button>
        {signOut}
      </div>
    </aside>
  );
}
