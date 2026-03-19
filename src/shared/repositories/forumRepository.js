import {
  getForoById,
  getForoByRouteId,
  getForoRules,
  getForosForTab,
  getForumMemberLimit,
  getForumRoleForHandle,
} from "../../interfaces/Foros/data";

export function getForumById(id) {
  return getForoById(id);
}

export function getForumByRouteId(routeId) {
  return getForoByRouteId(routeId);
}

export function getForumsForTab(tabId) {
  return getForosForTab(tabId);
}

export function getRulesForForum(id) {
  return getForoRules(id);
}

export function getMemberLimit(forum) {
  return getForumMemberLimit(forum);
}

export function getRoleForHandle(handle) {
  return getForumRoleForHandle(handle);
}
