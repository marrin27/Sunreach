import { buildPathWithQuery, resolveSafeReturnPath } from "@/application/navigation/query";
import { ROUTE_PATHS } from "@/application/navigation/paths";

export const AUTH_FROM_QUERY_KEY = "from";
export const AUTH_TOKEN_COOKIE_KEY = "app_token";
export const AUTH_USER_STORAGE_KEY = "app_auth_user";
export const AUTH_REFRESH_TOKEN_STORAGE_KEY = "app_refresh_token";
export const AUTH_TOKEN_EXPIRES_AT_STORAGE_KEY = "app_token_expires_at";
export const AUTH_REFRESH_EXPIRES_AT_STORAGE_KEY = "app_refresh_expires_at";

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

function resolveExpiryTimestamp(secondsFromNow) {
  const seconds = Number(secondsFromNow ?? 0);
  if (!Number.isFinite(seconds) || seconds <= 0) {
    return "";
  }

  return String(Date.now() + seconds * 1000);
}

function removeStoredTokenPair(storage) {
  storage.removeItem("token");
  storage.removeItem(AUTH_REFRESH_TOKEN_STORAGE_KEY);
  storage.removeItem(AUTH_TOKEN_EXPIRES_AT_STORAGE_KEY);
  storage.removeItem(AUTH_REFRESH_EXPIRES_AT_STORAGE_KEY);
}

function writeStoredTokenPair(storage, session) {
  const accessToken = String(session.accessToken ?? session.token ?? "").trim();
  const refreshToken = String(session.refreshToken ?? "").trim();
  storage.setItem("token", accessToken);
  if (refreshToken) {
    storage.setItem(AUTH_REFRESH_TOKEN_STORAGE_KEY, refreshToken);
  }
  storage.setItem(
    AUTH_TOKEN_EXPIRES_AT_STORAGE_KEY,
    resolveExpiryTimestamp(session.expiresIn)
  );
  storage.setItem(
    AUTH_REFRESH_EXPIRES_AT_STORAGE_KEY,
    resolveExpiryTimestamp(session.refreshExpiresIn)
  );
}

/**
 * Persists the authenticated token pair returned by the backend.
 *
 * @param {object} session Auth session payload.
 * @param {string} [session.accessToken] Backend access token.
 * @param {string} [session.token] Internal access token alias.
 * @param {string} [session.refreshToken] Backend refresh token.
 * @param {number} [session.expiresIn] Access token TTL in seconds.
 * @param {number} [session.refreshExpiresIn] Refresh token TTL in seconds.
 * @param {object} [session.user] Authenticated user snapshot.
 * @param {object} [options]
 * @param {boolean} [options.remember=true] Whether to keep the token in localStorage.
 * @returns {void}
 */
export function persistClientAuthSession(session = {}, { remember = true } = {}) {
  if (typeof window === "undefined") return;
  const accessToken = String(session.accessToken ?? session.token ?? "").trim();
  if (!accessToken) return;

  if (remember) {
    removeStoredTokenPair(sessionStorage);
    writeStoredTokenPair(localStorage, session);
  } else {
    removeStoredTokenPair(localStorage);
    writeStoredTokenPair(sessionStorage, session);
  }

  if (session.user && typeof session.user === "object") {
    persistClientAuthUser(session.user);
  }
  document.cookie = `${AUTH_TOKEN_COOKIE_KEY}=${encodeURIComponent(accessToken)}; Path=/; SameSite=Lax`;
}

/**
 * Backward-compatible helper for access-token-only callers.
 *
 * @param {string} token Token value to persist.
 * @param {object} [options]
 * @param {boolean} [options.remember=true] Whether to keep the token in localStorage.
 * @param {object|null} [options.user=null] Authenticated user snapshot.
 * @returns {void}
 */
export function persistClientAuthToken(token, { remember = true, user = null } = {}) {
  persistClientAuthSession({ accessToken: token, user }, { remember });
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
  removeStoredTokenPair(localStorage);
  removeStoredTokenPair(sessionStorage);
  localStorage.removeItem(AUTH_USER_STORAGE_KEY);
  sessionStorage.removeItem(AUTH_USER_STORAGE_KEY);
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

/**
 * Reads the persisted access token.
 *
 * @returns {string|null} Stored access token.
 */
export function readClientAccessToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token") ?? sessionStorage.getItem("token");
}

/**
 * Reads the persisted refresh token.
 *
 * @returns {string|null} Stored refresh token.
 */
export function readClientRefreshToken() {
  if (typeof window === "undefined") return null;
  return (
    localStorage.getItem(AUTH_REFRESH_TOKEN_STORAGE_KEY) ??
    sessionStorage.getItem(AUTH_REFRESH_TOKEN_STORAGE_KEY)
  );
}

/**
 * Reports whether the current client session is persisted beyond this tab.
 *
 * @returns {boolean} True when tokens live in localStorage.
 */
export function isClientAuthRemembered() {
  if (typeof window === "undefined") return true;
  return Boolean(
    localStorage.getItem("token") ||
    localStorage.getItem(AUTH_REFRESH_TOKEN_STORAGE_KEY)
  );
}
