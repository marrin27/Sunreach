import { buildPathWithQuery, resolveSafeReturnPath } from "@/application/navigation/query";
import { ROUTE_PATHS } from "@/application/navigation/paths";

export const AUTH_FROM_QUERY_KEY = "from";
export const AUTH_TOKEN_COOKIE_KEY = "app_token";

function normalizeStateFrom(stateFrom = null) {
  if (!stateFrom || typeof stateFrom !== "object") return null;
  const pathname = typeof stateFrom.pathname === "string" ? stateFrom.pathname : "";
  const search = typeof stateFrom.search === "string" ? stateFrom.search : "";
  return `${pathname}${search}` || null;
}

export function resolveAuthFromPath({ search = "", stateFrom = null, fallbackPath = ROUTE_PATHS.home } = {}) {
  const params = new URLSearchParams(String(search ?? "").replace(/^\?/, ""));
  const queryFrom = resolveSafeReturnPath(params.get(AUTH_FROM_QUERY_KEY), "");
  if (queryFrom) {
    return queryFrom;
  }

  const stateReturnPath = resolveSafeReturnPath(normalizeStateFrom(stateFrom), "");
  if (stateReturnPath) {
    return stateReturnPath;
  }

  return resolveSafeReturnPath(fallbackPath, ROUTE_PATHS.home);
}

export function buildLoginPath(fromPath = null) {
  const safeFrom = resolveSafeReturnPath(fromPath, "");
  if (!safeFrom) {
    return ROUTE_PATHS.login;
  }

  return buildPathWithQuery(ROUTE_PATHS.login, { [AUTH_FROM_QUERY_KEY]: safeFrom });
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
  return document.cookie.split(";").some((entry) => entry.trim().startsWith(`${AUTH_TOKEN_COOKIE_KEY}=`));
}
