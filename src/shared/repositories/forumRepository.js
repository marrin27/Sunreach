// Capa de acceso a dominio para foros.
import {
  FOROS_FEATURED_SOURCES,
  FORUM_ROLE,
  canCreateOrJoinMoreForums,
  createForum,
  getForoById as getForoByIdFromData,
  getForoByRouteId as getForoByRouteIdFromData,
  getForoCommunicationItems as getForoCommunicationItemsFromData,
  getForoNewsItems as getForoNewsItemsFromData,
  getForoOpinionItems as getForoOpinionItemsFromData,
  getForoOpinions as getForoOpinionsFromData,
  getForoPublications as getForoPublicationsFromData,
  getForoRules as getForoRulesFromData,
  getForosByMemberHandle as getForosByMemberHandleFromData,
  getForosForTab as getForosForTabFromData,
  getForumMemberLimit as getForumMemberLimitFromData,
  getForumRoleForHandle as getForumRoleForHandleFromData,
  moderateForumMember,
  publishForoCommunication,
  publishForoDraftOpinion,
  publishForoDraftPublication,
  reportForumContent,
  setForumMemberRole,
  toggleForumMembership,
  transferForumAdmin,
  updateForum,
} from "../../interfaces/Foros/data";

export { FOROS_FEATURED_SOURCES, FORUM_ROLE };

export function getForumById(id) {
  return getForoByIdFromData(id);
}

export function getForumByRouteId(routeId) {
  return getForoByRouteIdFromData(routeId);
}

export function getForumsForTab(tabId) {
  return getForosForTabFromData(tabId);
}

export function getForumsByMemberHandle(handle) {
  return getForosByMemberHandleFromData(handle);
}

export function getRulesForForum(id) {
  return getForoRulesFromData(id);
}

export function getMemberLimit(forum) {
  return getForumMemberLimitFromData(forum);
}

export function getRoleForHandle(handle) {
  return getForumRoleForHandleFromData(handle);
}

export function getForumNewsItems(forumId) {
  return getForoNewsItemsFromData(forumId);
}

export function getForumOpinionItems(forumId) {
  return getForoOpinionItemsFromData(forumId);
}

export function getForumCommunicationItems(forumId) {
  return getForoCommunicationItemsFromData(forumId);
}

export function getForumOpinions(forumId) {
  return getForoOpinionsFromData(forumId);
}

export function getForumPublications(forumId) {
  return getForoPublicationsFromData(forumId);
}

export {
  canCreateOrJoinMoreForums,
  createForum,
  moderateForumMember,
  publishForoCommunication,
  publishForoDraftOpinion,
  publishForoDraftPublication,
  reportForumContent,
  setForumMemberRole,
  toggleForumMembership,
  transferForumAdmin,
  updateForum,
};

export const getForoById = getForumById;
export const getForoByRouteId = getForumByRouteId;
export const getForosForTab = getForumsForTab;
export const getForosByMemberHandle = getForumsByMemberHandle;
export const getForoRules = getRulesForForum;
export const getForumMemberLimit = getMemberLimit;
export const getForumRoleForHandle = getRoleForHandle;
export const getForoNewsItems = getForumNewsItems;
export const getForoOpinionItems = getForumOpinionItems;
export const getForoCommunicationItems = getForumCommunicationItems;
export const getForoOpinions = getForumOpinions;
export const getForoPublications = getForumPublications;
