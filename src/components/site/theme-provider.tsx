"use client";
import { ThemeProvider as NextThemes } from "next-themes";
import type { ReactNode } from "react";

export function ThemeProvider({ children, defaultTheme }: { children: ReactNode; defaultTheme: string }) {
  return (
    <NextThemes attribute="class" defaultTheme={defaultTheme} enableSystem storageKey="aw-theme" disableTransitionOnChange>
      {children}
    </NextThemes>
  );
}
