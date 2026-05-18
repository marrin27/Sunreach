import { NextResponse } from "next/server";

const AUTH_TOKEN_COOKIE_KEY = "app_token";
const AUTH_FROM_QUERY_KEY = "from";
const PUBLIC_PATHS = new Set(["/login"]);

function isStaticPath(pathname = "") {
  return pathname.startsWith("/_next")
    || pathname.startsWith("/api")
    || pathname === "/favicon.ico"
    || /\.[a-zA-Z0-9]+$/.test(pathname);
}

export function proxy(request) {
  const { pathname, search } = request.nextUrl;

  if (isStaticPath(pathname)) {
    return NextResponse.next();
  }

  const hasAuthCookie = Boolean(request.cookies.get(AUTH_TOKEN_COOKIE_KEY)?.value);
  const isPublicPath = PUBLIC_PATHS.has(pathname);

  if (!hasAuthCookie && !isPublicPath) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set(AUTH_FROM_QUERY_KEY, `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}
