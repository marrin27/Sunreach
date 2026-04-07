import { buildPathWithQuery, resolveSafeReturnPath } from "./nextNavigationContract";

export const AUTH_FROM_QUERY_KEY = "from";
export const AUTH_TOKEN_COOKIE_KEY = "app_token";

function normalizeStateFrom(stateFrom = null) {
  if (!stateFrom || typeof stateFrom !== "object") return null;
  const pathname = typeof stateFrom.pathname === "string" ? stateFrom.pathname : "";
  const search = typeof stateFrom.search === "string" ? stateFrom.search : "";
  return `${pathname}${search}` || null;
}

export function resolveAuthFromPath({ search = "", stateFrom = null, fallbackPath = "/home" } = {}) {
  const params = new URLSearchParams(String(search ?? "").replace(/^\?/, ""));
  const queryFrom = resolveSafeReturnPath(params.get(AUTH_FROM_QUERY_KEY), "");
  if (queryFrom) {
    return queryFrom;
  }

  const legacyStateFrom = resolveSafeReturnPath(normalizeStateFrom(stateFrom), "");
  if (legacyStateFrom) {
    return legacyStateFrom;
  }

  return resolveSafeReturnPath(fallbackPath, "/home");
}

export function buildLoginPath(fromPath = null) {
  const safeFrom = resolveSafeReturnPath(fromPath, "");
  if (!safeFrom) {
    return "/login";
  }

  return buildPathWithQuery("/login", { [AUTH_FROM_QUERY_KEY]: safeFrom });
}

export function persistClientAuthToken(token) {
  if (typeof window === "undefined") return;
  const normalizedToken = String(token ?? "").trim();
  if (!normalizedToken) return;
  localStorage.setItem("token", normalizedToken);
  document.cookie = `${AUTH_TOKEN_COOKIE_KEY}=${encodeURIComponent(normalizedToken)}; Path=/; SameSite=Lax`;
}

export function clearClientAuthSession() {
  if (typeof window === "undefined") return;
  localStorage.removeItem("token");
  document.cookie = `${AUTH_TOKEN_COOKIE_KEY}=; Path=/; Max-Age=0; SameSite=Lax`;
}

export function hasClientAuthSession() {
  if (typeof window === "undefined") return false;
  if (localStorage.getItem("token")) return true;
  return document.cookie.split(";").some((entry) => entry.trim().startsWith(`${AUTH_TOKEN_COOKIE_KEY}=`));
}
