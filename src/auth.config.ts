import type { NextAuthConfig } from "next-auth";

/** Edge-safe part of the auth setup, shared by middleware and the full config in `auth.ts`. */
export const authConfig = {
  pages: { signIn: "/admin/login" },
  session: { strategy: "jwt", maxAge: 60 * 60 * 12 },
  providers: [],
  trustHost: true,
} satisfies NextAuthConfig;
