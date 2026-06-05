import { CURRENT_PROFILE_HANDLE } from "@/repositories/profile/currentUser";
import { normalizeProfileHandle } from "../../../repositories/profile/normalizers";
import { isArrayPayload, isObjectPayload, resolveApiOrMock } from "../../../repositories/shared/apiRepository";
import { MAX_FORUM_RULES } from "./forums.constants";
import { FOROS_BY_TAB, FOROS_INDEX, FORUM_ROLE, FORUM_MEMBER_LIMIT } from "./forums.seed";

/**
 * Normalizes a forum route token for route/id comparisons.
 *
 * Route values can arrive URL-encoded or with plus separators from text-token
 * routing. This keeps selectors tolerant without changing stored forum ids.
 *
 * @param {string} value - Raw route token or forum id candidate.
 * @returns {string} Lowercase comparable token, or an empty string.
 */
function normalizeForumRouteToken(value) {
  const decodedValue = decodeURIComponent(String(value ?? "").trim().toLowerCase());
  if (!decodedValue) return "";
  return decodedValue.replace(/\+/g, "-");
}

/**
 * Retrieves forums ordered for a specific Forums tab.
 *
 * Falls back to every forum when the tab does not define an explicit order.
 *
 * @param {string} tabId - Forum tab identifier such as `para-ti` or `nacional`.
 * @returns {Array<Object>} Hydrated forum records for the requested tab.
 */
export const getForosForTab = (tabId) => {
  const orderedIds = FOROS_BY_TAB[tabId] ?? [];
  if (orderedIds.length) {
    return orderedIds.map((id) => FOROS_INDEX.get(id)).filter(Boolean);
  }

  return Array.from(FOROS_INDEX.values());
};

/**
 * Retrieves forums for a tab from the backend or mock repository.
 *
 * @param {string} tabId Forum tab id.
 * @returns {Promise<Array<Object>>} Forum records.
 */
export const listForosForTab = (tabId) =>
  resolveApiOrMock({
    path: `/forums/tabs/${encodeURIComponent(tabId ?? "")}`,
    mockResolver: () => getForosForTab(tabId),
    validate: isArrayPayload,
    fallbackLabel: "forums tab",
  });

/**
 * Retrieves every hydrated forum in repository order.
 *
 * @returns {Array<Object>} All forum records from the simulated backend index.
 */
export const getAllForos = () => Array.from(FOROS_INDEX.values());

/**
 * Retrieves every forum from the backend or mock repository.
 *
 * @returns {Promise<Array<Object>>} Forum records.
 */
export const listAllForos = () =>
  resolveApiOrMock({
    path: "/forums",
    mockResolver: getAllForos,
    validate: isArrayPayload,
    fallbackLabel: "forums",
  });

/**
 * Finds a forum by its canonical repository id.
 *
 * @param {string} forumId - Canonical forum id.
 * @returns {Object|null} Forum record, or null when no forum exists.
 */
export const getForoById = (forumId) => {
  if (!forumId) {
    return null;
  }
  return FOROS_INDEX.get(forumId) ?? null;
};

/**
 * Retrieves one forum by id from the backend or mock repository.
 *
 * @param {string} forumId Canonical forum id.
 * @returns {Promise<Object|null>} Forum record or null.
 */
export const fetchForoById = (forumId) => {
  if (!forumId) {
    return Promise.resolve(null);
  }

  return resolveApiOrMock({
    path: `/forums/${encodeURIComponent(forumId)}`,
    mockResolver: () => getForoById(forumId),
    validate: (payload) => payload === null || isObjectPayload(payload),
    fallbackLabel: "forum",
  });
};

/**
 * Finds a forum by its route id or route-like id variant.
 *
 * Supports decoded route ids and normalized plus/hyphen variants so route
 * consumers can resolve forum detail pages consistently.
 *
 * @param {string} forumRouteId - Route id candidate from navigation.
 * @returns {Object|null} Matching forum record, or null when unresolved.
 */
export const getForoByRouteId = (forumRouteId) => {
  if (!forumRouteId) {
    return null;
  }

  const normalizedCandidate = normalizeForumRouteToken(forumRouteId);

  return (
    Array.from(FOROS_INDEX.values()).find((forum) => {
      const normalizedRouteId = normalizeForumRouteToken(forum.routeId);
      const normalizedForumId = normalizeForumRouteToken(forum.id);
      return normalizedRouteId === normalizedCandidate || normalizedForumId === normalizedCandidate;
    }) ?? null
  );
};

/**
 * Resolves a forum from either a route id or canonical id.
 *
 * Route lookup is attempted first because public URLs are allowed to use
 * normalized title tokens that differ from the stored repository id.
 *
 * @param {string} forumRouteIdOrId - Route id or canonical id candidate.
 * @returns {Object|null} Matching forum record, or null when unresolved.
 */
export const getForoByRouteOrId = (forumRouteIdOrId) => {
  if (!forumRouteIdOrId) {
    return null;
  }

  return getForoByRouteId(forumRouteIdOrId) ?? getForoById(forumRouteIdOrId) ?? null;
};

/**
 * Retrieves the bounded rules list for a forum.
 *
 * @param {string} forumId - Canonical forum id.
 * @returns {Array<string>} Forum rules trimmed to `MAX_FORUM_RULES`.
 */
export const getForoRules = (forumId) => {
  const forum = getForoById(forumId);
  return Array.isArray(forum?.rules) ? forum.rules.slice(0, MAX_FORUM_RULES) : [];
};

/**
 * Finds a member role for a handle in a forum.
 *
 * @param {string} forumId - Canonical forum id.
 * @param {string} [handle=CURRENT_PROFILE_HANDLE] - Profile handle to resolve.
 * @returns {string|null} Forum role id, or null when the handle is not a member.
 */
export const getForumRoleForHandle = (forumId, handle = CURRENT_PROFILE_HANDLE) => {
  const forum = getForoById(forumId);
  const normalizedHandle = normalizeProfileHandle(handle);
  if (!forum || !normalizedHandle) return null;

  return (
    forum.members.find((member) => normalizeProfileHandle(member.handle) === normalizedHandle)?.role ?? null
  );
};

/**
 * Retrieves forums where a profile handle is currently a member.
 *
 * @param {string} handle - Profile handle to search for.
 * @returns {Array<Object>} Forums containing the handle in their members list.
 */
export const getForosByMemberHandle = (handle) => {
  const normalizedHandle = normalizeProfileHandle(handle);
  if (!normalizedHandle) {
    return [];
  }

  return Array.from(FOROS_INDEX.values()).filter((forum) =>
    forum.members.some((member) => normalizeProfileHandle(member.handle) === normalizedHandle)
  );
};

/**
 * Returns the per-profile forum membership limit.
 *
 * @returns {number} Maximum number of forums a profile can create or join.
 */
export const getForumMemberLimit = () => FORUM_MEMBER_LIMIT;

/**
 * Checks whether a handle can create or join another forum.
 *
 * @param {string} [handle=CURRENT_PROFILE_HANDLE] - Profile handle to check.
 * @returns {boolean} True when the profile has not reached the forum limit.
 */
export const canCreateOrJoinMoreForums = (handle = CURRENT_PROFILE_HANDLE) =>
  getForosByMemberHandle(handle).length < FORUM_MEMBER_LIMIT;

export { FORUM_ROLE };
