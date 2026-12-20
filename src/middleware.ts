import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/auth.config";
import { defaultLocale, isLocale } from "@/lib/i18n";

const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const { pathname, search } = req.nextUrl;

  if (pathname.startsWith("/admin")) {
    if (pathname === "/admin/login" || req.auth) return NextResponse.next();
    const url = new URL("/admin/login", req.url);
    url.searchParams.set("from", pathname);
    return NextResponse.redirect(url);
  }

  const first = pathname.split("/")[1];
  if (isLocale(first)) {
    const res = NextResponse.next();
    res.headers.set("x-locale", first);
    return res;
  }

  const cookie = req.cookies.get("locale")?.value;
  const locale = isLocale(cookie) ? cookie : defaultLocale;
  return NextResponse.redirect(new URL(`/${locale}${pathname === "/" ? "" : pathname}${search}`, req.url));
});

export const config = {
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
