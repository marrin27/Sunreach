import { registerSessionReset } from "@/application/auth/sessionScope";

/**
 * In-memory index of the forums the backend has returned so far.
 *
 * Synchronous consumers (route resolution, post scopes, selectors) read this
 * index. It is only populated by real API responses (`GET /forums`,
 * `GET /forums/{idOrSlug}`, `GET /forums/discover`, `GET /search/forums`), so it
 * never contains data that the backend did not send.
 */
const forumsById = new Map();

/**
 * Normalizes a forum route token for route/id comparisons.
 *
 * Route values can arrive URL-encoded or with plus separators from text-token
 * routing.
 *
 * @param {string} value - Raw route token or forum id candidate.
 * @returns {string} Lowercase comparable token, or an empty string.
 */
export function normalizeForumRouteToken(value) {
  let decodedValue = String(value ?? "").trim().toLowerCase();
  try {
    decodedValue = decodeURIComponent(decodedValue);
  } catch {
    // Keep the raw token when it is not valid URI encoding.
  }

  return decodedValue.replace(/\+/g, "-");
}

/**
 * Stores forums in the index, replacing any previous copy with the same id.
 *
 * List, discovery and search responses carry only a member preview, while the
 * single-forum response carries the roster. A preview must not replace a fuller
 * roster already cached, so the larger member list is kept.
 *
 * @param {Array<Object>} forums - Forum UI entities (see `mapForumSummary`).
 * @returns {Array<Object>} The same forums, for chaining.
 */
export function rememberForums(forums) {
  forums.forEach((forum, index) => {
    if (!forum?.id) {
      return;
    }

    const cached = forumsById.get(forum.id);
    const keepsCachedRoster =
      cached && (cached.members?.length ?? 0) > (forum.members?.length ?? 0);
    const stored = keepsCachedRoster ? { ...forum, members: cached.members } : forum;

    forumsById.set(forum.id, stored);
    forums[index] = stored;
  });

  return forums;
}

/**
 * Lists every forum seen so far, in insertion order.
 *
 * @returns {Array<Object>} Cached forum entities.
 */
export function listCachedForums() {
  return Array.from(forumsById.values());
}

/**
 * Finds a cached forum by backend id.
 *
 * @param {string} forumId - Backend forum id.
 * @returns {Object|null} Cached forum or null.
 */
export function findCachedForumById(forumId) {
  return forumId ? forumsById.get(String(forumId)) ?? null : null;
}

/**
 * Finds a cached forum by route slug or backend id.
 *
 * @param {string} routeIdOrId - Route slug or id candidate.
 * @returns {Object|null} Cached forum or null.
 */
export function findCachedForumByRoute(routeIdOrId) {
  const candidate = normalizeForumRouteToken(routeIdOrId);
  if (!candidate) {
    return null;
  }

  return (
    listCachedForums().find(
      (forum) =>
        normalizeForumRouteToken(forum.routeId) === candidate ||
        normalizeForumRouteToken(forum.id) === candidate
    ) ?? null
  );
}

/**
 * Empties the index. Used on logout and by tests.
 *
 * @returns {void}
 */
export function clearForumsCache() {
  forumsById.clear();
}

// Membership flags are per user, so the index must not outlive the session.
registerSessionReset(clearForumsCache);
