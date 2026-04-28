import { CURRENT_PROFILE_HANDLE } from "../../../../shared/domain/profiles";
import { normalizeProfileHandle } from "../../../../shared/repositories/profile/normalizers";
import { MAX_FORUM_RULES } from "../../../../interfaces/Forums/forums.constants.js";
import { FOROS_BY_TAB, FOROS_INDEX, FORUM_ROLE, FORUM_MEMBER_LIMIT } from "./seed";

function normalizeForumRouteToken(value) {
  const decodedValue = decodeURIComponent(String(value ?? "").trim().toLowerCase());
  if (!decodedValue) return "";
  return decodedValue.replace(/\+/g, "-");
}

export const getForosForTab = (tabId) => {
  const orderedIds = FOROS_BY_TAB[tabId] ?? [];
  if (orderedIds.length) {
    return orderedIds.map((id) => FOROS_INDEX.get(id)).filter(Boolean);
  }

  return Array.from(FOROS_INDEX.values());
};

export const getAllForos = () => Array.from(FOROS_INDEX.values());

export const getForoById = (forumId) => {
  if (!forumId) {
    return null;
  }
  return FOROS_INDEX.get(forumId) ?? null;
};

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

export const getForoByRouteOrId = (forumRouteIdOrId) => {
  if (!forumRouteIdOrId) {
    return null;
  }

  return getForoByRouteId(forumRouteIdOrId) ?? getForoById(forumRouteIdOrId) ?? null;
};

export const getForoRules = (forumId) => {
  const forum = getForoById(forumId);
  return Array.isArray(forum?.rules) ? forum.rules.slice(0, MAX_FORUM_RULES) : [];
};

export const getForumRoleForHandle = (forumId, handle = CURRENT_PROFILE_HANDLE) => {
  const forum = getForoById(forumId);
  const normalizedHandle = normalizeProfileHandle(handle);
  if (!forum || !normalizedHandle) return null;

  return (
    forum.members.find((member) => normalizeProfileHandle(member.handle) === normalizedHandle)?.role ?? null
  );
};

export const getForosByMemberHandle = (handle) => {
  if (!handle) {
    return [];
  }

  return Array.from(FOROS_INDEX.values()).filter((forum) =>
    forum.members.some((member) => member.handle === handle)
  );
};

export const getForumMemberLimit = () => FORUM_MEMBER_LIMIT;

export const canCreateOrJoinMoreForums = (handle = CURRENT_PROFILE_HANDLE) =>
  getForosByMemberHandle(handle).length < FORUM_MEMBER_LIMIT;

export { FORUM_ROLE };
