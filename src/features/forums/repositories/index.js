/**
 * Public repository barrel for the Forums feature domain.
 *
 * Consumers outside `features/forums/repositories` should import from this
 * module instead of reaching into the internal files.
 */
export { MAX_FORUM_RULES, FORUM_ROLE, FORUM_MEMBER_LIMIT } from "./forums.constants";
export { clearForumsCache } from "./forums.cache";
export {
  canCreateOrJoinMoreForums,
  getAllForums,
  getForumById,
  getForumByRouteOrId,
  getForumByRouteId,
  getForumRules,
  getForumsByMemberHandle,
  getForumMemberLimit,
  getForumRoleForHandle,
} from "./forums.selectors";
export {
  ForumWritesUnavailableError,
  createForum,
  moderateForumMember,
  setForumMemberRole,
  toggleForumMembership,
  transferForumAdmin,
  updateForum,
  reportForumContent,
} from "./forums.mutations";
export { buildForumHomePostData, filterNewsByForum } from "./forums.homePost";
export {
  canWriteForums,
  fetchForumById,
  listDiscoverForums,
  listForumHomePosts,
  listForumPosts,
  listJoinedForums,
  mapForumSummary,
  searchForums,
} from "./forums.api";
