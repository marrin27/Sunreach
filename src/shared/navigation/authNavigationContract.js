import { buildPathWithQuery, resolveSafeReturnPath } from "./nextNavigationContract";

export const AUTH_FROM_QUERY_KEY = "from";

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
