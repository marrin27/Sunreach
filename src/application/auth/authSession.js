import { buildPathWithQuery, resolveSafeReturnPath } from "@/application/navigation/query";
import { ROUTE_PATHS } from "@/application/navigation/paths";

export const AUTH_FROM_QUERY_KEY = "from";
export const AUTH_TOKEN_COOKIE_KEY = "app_token";
export const AUTH_USER_STORAGE_KEY = "app_auth_user";

/**
 * Converts router state into a return-path candidate.
 *
 * @param {object|null} [stateFrom=null] Router location-like state.
 * @returns {string|null} Path plus query string, or null when unavailable.
 */
function normalizeStateFrom(stateFrom = null) {
  if (!stateFrom || typeof stateFrom !== "object") return null;
  const pathname = typeof stateFrom.pathname === "string" ? stateFrom.pathname : "";
  const search = typeof stateFrom.search === "string" ? stateFrom.search : "";
  return `${pathname}${search}` || null;
}

/**
 * Resolves the safe post-auth return path.
 *
 * Query `from` wins over router state, then falls back to the supplied fallback
 * path. Every candidate is passed through the safe-return-path guard.
 *
 * @param {object} [params]
 * @param {string} [params.search=""] Current location search string.
 * @param {object|null} [params.stateFrom=null] Router state return location.
 * @param {string} [params.fallbackPath=ROUTE_PATHS.home] Final fallback path.
 * @returns {string} Safe return path.
 */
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

/**
 * Builds the login path with a safe `from` query when available.
 *
 * @param {string|null} [fromPath=null] Requested post-login return path.
 * @returns {string} Login route path.
 */
export function buildLoginPath(fromPath = null) {
  const safeFrom = resolveSafeReturnPath(fromPath, "");
  if (!safeFrom) {
    return ROUTE_PATHS.login;
  }

  return buildPathWithQuery(ROUTE_PATHS.login, { [AUTH_FROM_QUERY_KEY]: safeFrom });
}

/**
 * Persists a client auth token in browser storage and a same-site cookie.
 *
 * @param {string} token Token value to persist.
 * @param {object} [options]
 * @param {boolean} [options.remember=true] Whether to keep the token in localStorage.
 * @returns {void}
 */
export function persistClientAuthToken(token, { remember = true, user = null } = {}) {
  if (typeof window === "undefined") return;
  const normalizedToken = String(token ?? "").trim();
  if (!normalizedToken) return;
  if (remember) {
    localStorage.setItem("token", normalizedToken);
  } else {
    localStorage.removeItem("token");
  }
  if (user && typeof user === "object") {
    persistClientAuthUser(user);
  }
  document.cookie = `${AUTH_TOKEN_COOKIE_KEY}=${encodeURIComponent(normalizedToken)}; Path=/; SameSite=Lax`;
}

/**
 * Persists the authenticated user returned by the backend.
 *
 * @param {Object} user Authenticated public profile.
 * @returns {void}
 */
export function persistClientAuthUser(user) {
  if (typeof window === "undefined") return;
  if (!user || typeof user !== "object" || Array.isArray(user)) return;

  try {
    localStorage.setItem(AUTH_USER_STORAGE_KEY, JSON.stringify(user));
  } catch {
    localStorage.removeItem(AUTH_USER_STORAGE_KEY);
  }
}

/**
 * Clears the client auth token from localStorage and cookie storage.
 *
 * @returns {void}
 */
export function clearClientAuthSession() {
  if (typeof window === "undefined") return;
  localStorage.removeItem("token");
  localStorage.removeItem(AUTH_USER_STORAGE_KEY);
  document.cookie = `${AUTH_TOKEN_COOKIE_KEY}=; Path=/; Max-Age=0; SameSite=Lax`;
}

/**
 * Checks whether the browser currently has an auth cookie.
 *
 * @returns {boolean} True when an auth cookie is present.
 */
export function hasClientAuthSession() {
  if (typeof window === "undefined") return false;
  return document.cookie.split(";").some((entry) => entry.trim().startsWith(`${AUTH_TOKEN_COOKIE_KEY}=`));
}

/**
 * Reads the profile returned by the auth backend from browser storage.
 *
 * @returns {Object|null} Stored authenticated user, or null when unavailable.
 */
export function readClientAuthUser() {
  if (typeof window === "undefined") return null;

  try {
    const stored = localStorage.getItem(AUTH_USER_STORAGE_KEY);
    if (!stored) return null;
    const parsed = JSON.parse(stored);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}
