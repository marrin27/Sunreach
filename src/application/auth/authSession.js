import { buildPathWithQuery, resolveSafeReturnPath } from "@/application/routing/query";
import { ROUTE_PATHS } from "@/application/routing/paths";

/**
 * Exported shared constant used by frontend consumers.
 * @type {*}
 */
export const AUTH_FROM_QUERY_KEY = "from";

const AUTH_STATE = {
  accessToken: "",
  user: null,
};

const authSubscribers = new Set();

function notifyAuthSubscribers() {
  authSubscribers.forEach((callback) => {
    try {
      callback();
    } catch {
      // Ignore subscriber errors to keep the auth store stable.
    }
  });
}

/**
 * Subscribes to in-memory auth session mutations.
 *
 * @param {Function} callback Auth change listener.
 * @returns {Function} Unsubscribe callback.
 */
export function subscribeClientAuthSession(callback) {
  if (typeof callback !== "function") return () => {};
  authSubscribers.add(callback);
  return () => {
    authSubscribers.delete(callback);
  };
}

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

function normalizeSessionValue(value) {
  return String(value ?? "").trim();
}

function normalizeAuthUser(user) {
  if (!user || typeof user !== "object" || Array.isArray(user)) {
    return null;
  }

  return user;
}

/**
 * Persists the authenticated access token and user snapshot in memory.
 *
 * The refresh token never touches JavaScript — it lives only in an httpOnly
 * cookie managed by the browser and the backend.
 *
 * @param {object} session Auth session payload.
 * @param {string} [session.accessToken] Backend access token.
 * @param {string} [session.token] Internal access token alias.
 * @param {object} [session.user] Authenticated user snapshot.
 * @returns {void}
 */
export function persistClientAuthSession(session = {}) {
  const accessToken = normalizeSessionValue(session.accessToken ?? session.token);
  if (!accessToken) return;

  AUTH_STATE.accessToken = accessToken;

  if (session.user !== undefined) {
    AUTH_STATE.user = normalizeAuthUser(session.user);
  }
  notifyAuthSubscribers();
}

/**
 * Backward-compatible helper for access-token-only callers.
 *
 * @param {string} token Token value to persist.
 * @param {object} [options]
 * @param {boolean} [options.remember=true] Whether to keep the token in memory session.
 * @param {object|null} [options.user=null] Authenticated user snapshot.
 * @returns {void}
 */
export function persistClientAuthToken(token, {user = null } = {}) {
  persistClientAuthSession({ accessToken: token, user });
}

/**
 * Persists the authenticated user returned by the backend.
 *
 * @param {Object} user Authenticated public profile.
 * @returns {void}
 */
export function persistClientAuthUser(user) {
  AUTH_STATE.user = normalizeAuthUser(user);
  notifyAuthSubscribers();
}

/**
 * Clears the client auth token from memory.
 *
 * @returns {void}
 */
export function clearClientAuthSession() {
  AUTH_STATE.accessToken = "";
  AUTH_STATE.user = null;
  notifyAuthSubscribers();
}

/**
 * Reports whether the browser currently has an auth session in memory.
 *
 * @returns {boolean} True when an auth token is present.
 */
export function hasClientAuthSession() {
  return Boolean(AUTH_STATE.accessToken);
}

/**
 * Reads the profile returned by the auth backend from memory.
 *
 * @returns {Object|null} Stored authenticated user, or null when unavailable.
 */
export function readClientAuthUser() {
  return AUTH_STATE.user;
}

/**
 * Reads the persisted access token.
 *
 * @returns {string|null} Stored access token.
 */
export function readClientAccessToken() {
  return AUTH_STATE.accessToken || null;
}

/**
 * Reads the persisted refresh token.
 *
 * @returns {string|null} Stored refresh token.
 */
