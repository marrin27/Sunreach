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

function resolveSafeInternalPath(candidate, fallback = "/home") {
  if (typeof candidate !== "string") return fallback;
  const trimmed = candidate.trim();
  if (!trimmed.startsWith("/")) return fallback;
  if (trimmed.startsWith("//")) return fallback;
  if (/^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed)) return fallback;
  return trimmed;
}

export function middleware(request) {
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

  if (hasAuthCookie && pathname === "/login") {
    const fromParam = request.nextUrl.searchParams.get(AUTH_FROM_QUERY_KEY);
    const targetPath = resolveSafeInternalPath(fromParam, "/home");
    const targetUrl = new URL(targetPath, request.url);
    return NextResponse.redirect(targetUrl);
  }

  return NextResponse.next();
}
