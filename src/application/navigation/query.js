import { ROUTE_PATHS } from "@/application/navigation/paths";

/**
 * Validates and normalizes an internal return path.
 *
 * Absolute URLs, protocol URLs, protocol-relative URLs, and non-string values
 * are rejected so return navigation cannot escape the application.
 *
 * @param {*} value - Return path candidate.
 * @returns {string|null} Safe internal path or null.
 */
function normalizeCandidatePath(value) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed.startsWith("/")) return null;
  if (trimmed.startsWith("//")) return null;
  if (/^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed)) return null;
  return trimmed;
}

/**
 * Resolves a safe internal return path.
 *
 * @param {*} candidatePath - Return path candidate.
 * @param {string} [fallbackPath=ROUTE_PATHS.home] - Fallback internal route.
 * @returns {string} Safe return path.
 */
export function resolveSafeReturnPath(candidatePath, fallbackPath = ROUTE_PATHS.home) {
  return normalizeCandidatePath(candidatePath) ?? fallbackPath;
}

/**
 * Adds, updates, or removes query parameters on a path.
 *
 * Null and empty-string values remove the key from existing query state.
 *
 * @param {string} basePath - Path with optional existing query string.
 * @param {Object} [query={}] - Query values to merge.
 * @returns {string} Path with merged query string.
 */
export function buildPathWithQuery(basePath, query = {}) {
  const safeBasePath = typeof basePath === "string" && basePath.trim() ? basePath : "/";
  const [pathWithoutQuery, existingQuery = ""] = safeBasePath.split("?");
  const searchParams = new URLSearchParams(existingQuery);

  Object.entries(query).forEach(([key, value]) => {
    if (!key) return;
    if (value == null || value === "") {
      searchParams.delete(key);
      return;
    }

    searchParams.set(key, String(value));
  });

  const serialized = searchParams.toString();
  return serialized ? `${pathWithoutQuery}?${serialized}` : pathWithoutQuery;
}

/**
 * Appends a safe `returnTo` query parameter.
 *
 * @param {string} targetPath - Target route.
 * @param {string} returnTo - Return path candidate.
 * @returns {string} Target route with safe return query when valid.
 */
export function appendReturnToQuery(targetPath, returnTo) {
  const safeReturnTo = normalizeCandidatePath(returnTo);
  if (!safeReturnTo) {
    return targetPath;
  }

  return buildPathWithQuery(targetPath, { returnTo: safeReturnTo });
}

/**
 * Reads navigation context from query string and optional navigation state.
 *
 * Query values win over state values because they survive refreshes and direct
 * links. Both sources are sanitized as internal return paths.
 *
 * @param {Object} [config={}] - Navigation context source.
 * @param {string} [config.search=""] - Location search string.
 * @param {Object|null} [config.state=null] - Optional navigation state.
 * @returns {Object} Safe `returnTo` and `nonMediaReturnTo` values.
 */
export function readNavigationContext({ search = "", state = null } = {}) {
  const params = new URLSearchParams(String(search ?? "").replace(/^\?/, ""));
  const queryReturnTo = normalizeCandidatePath(params.get("returnTo"));
  const queryNonMediaReturnTo = normalizeCandidatePath(params.get("nonMediaReturnTo"));

  const stateReturnTo =
    typeof state?.returnTo === "string" ? normalizeCandidatePath(state.returnTo) : null;
  const stateNonMediaReturnTo =
    typeof state?.nonMediaReturnTo === "string"
      ? normalizeCandidatePath(state.nonMediaReturnTo)
      : null;

  return {
    returnTo: queryReturnTo ?? stateReturnTo ?? null,
    nonMediaReturnTo: queryNonMediaReturnTo ?? stateNonMediaReturnTo ?? null,
  };
}
