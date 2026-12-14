import { getCurrentUser } from "@/features/user/repositories/currentUser";
import { normalizeUserHandle } from "../../user/repositories/normalizers";
import { FORUM_MEMBER_LIMIT, MAX_FORUM_RULES } from "./forums.constants";
import {
  findCachedForumById,
  findCachedForumByRoute,
  listCachedForums,
} from "./forums.cache";

/**
 * Retrieves every forum the backend has returned in this session.
 *
 * @returns {Array<Object>} Cached forum records.
 */
export const getAllForums = () => listCachedForums();

/**
 * Finds a cached forum by its backend id.
 *
 * @param {string} forumId - Backend forum id.
 * @returns {Object|null} Forum record, or null when it was not loaded yet.
 */
export const getForumById = (forumId) => findCachedForumById(forumId);

/**
 * Finds a cached forum by its route slug or id variant.
 *
 * @param {string} forumRouteId - Route id candidate from navigation.
 * @returns {Object|null} Matching forum record, or null when unresolved.
 */
export const getForumByRouteId = (forumRouteId) => findCachedForumByRoute(forumRouteId);

/**
 * Resolves a cached forum from either a route slug or a backend id.
 *
 * Cold navigation (direct link) can run before any forum was loaded; callers
 * that need the forum in that case must use `fetchForumById`.
 *
 * @param {string} forumRouteIdOrId - Route id or backend id candidate.
 * @returns {Object|null} Matching forum record, or null when unresolved.
 */
export const getForumByRouteOrId = (forumRouteIdOrId) => findCachedForumByRoute(forumRouteIdOrId);

/**
 * Retrieves the bounded rules list for a forum.
 *
 * @param {string} forumId - Backend forum id.
 * @returns {Array<string>} Forum rules trimmed to `MAX_FORUM_RULES`.
 */
export const getForumRules = (forumId) => {
  const forum = getForumById(forumId);
  return Array.isArray(forum?.rules) ? forum.rules.slice(0, MAX_FORUM_RULES) : [];
};

/**
 * Finds a member role for a handle in a forum.
 *
 * The backend does not expose member lists yet, so this resolves to null until
 * forum entities carry `members`.
 *
 * @param {string} forumId - Backend forum id.
 * @param {string} [handle] - User handle to resolve; defaults to the current user's handle.
 * @returns {string|null} Forum role id, or null when unknown.
 */
export const getForumRoleForHandle = (forumId, handle = getCurrentUser()?.handle) => {
  const forum = getForumById(forumId);
  const normalizedHandle = normalizeUserHandle(handle);
  if (!forum || !normalizedHandle) return null;
  if (forum.myRole && normalizedHandle === normalizeUserHandle(getCurrentUser()?.handle)) {
    return forum.myRole;
  }

  return (
    (forum.members ?? []).find((member) => normalizeUserHandle(member.handle) === normalizedHandle)
      ?.role ?? null
  );
};

/**
 * Retrieves the cached forums the authenticated user belongs to.
 *
 * Membership comes from the backend `isMember` flag; the handle is accepted for
 * API compatibility and only the authenticated user has membership data.
 *
 * @returns {Array<Object>} Forums with `isMember` true.
 */
export const getForumsByMemberHandle = () => listCachedForums().filter((forum) => forum.isMember);

/**
 * Returns the per-user forum membership limit.
 *
 * @returns {number} Maximum number of forums a user can create or join.
 */
export const getForumMemberLimit = () => FORUM_MEMBER_LIMIT;

/**
 * Checks whether the user can create or join another forum.
 *
 * @returns {boolean} True when the user has not reached the forum limit.
 */
export const canCreateOrJoinMoreForums = () => getForumsByMemberHandle().length < FORUM_MEMBER_LIMIT;
