import type { Metadata } from "next";
import type { ReactNode } from "react";
import "../../globals.css";
import "../../admin.css";
import { inter, plexArabic } from "@/lib/fonts";
import { ThemeProvider } from "@/components/site/theme-provider";

export const metadata: Metadata = { title: "Admin | Abdulrahman Wali", robots: { index: false, follow: false } };

export default function AdminRoot({ children }: { children: ReactNode }) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning className={`${inter.variable} ${plexArabic.variable}`}>
      <body><ThemeProvider defaultTheme="system">{children}</ThemeProvider></body>
    </html>
  );
}
