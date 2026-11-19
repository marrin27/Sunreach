/**
 * Public repository barrel for the Forums feature domain.
 *
 * Consumers outside `features/forums/repositories` should import from this
 * module instead of reaching into selectors, mutations, seed data, or content
 * helpers directly. The underlying files remain implementation details of the
 * simulated Forums backend.
 */
export { MAX_FORUM_RULES } from "./forums.constants";
export { FORUM_ROLE } from "./forums.mock";
export {
  canCreateOrJoinMoreForums,
  getAllForums,
  listAllForums,
  getForumById,
  fetchForumById,
  getForumByRouteOrId,
  getForumByRouteId,
  getForumRules,
  getForumsByMemberHandle,
  getForumsForTab,
  listForumsForTab,
  getForumMemberLimit,
  getForumRoleForHandle,
} from "./forums.selectors";
export {
  createForum,
  createForumRemote,
  moderateForumMember,
  moderateForumMemberRemote,
  setForumMemberRole,
  updateForumMemberRole,
  toggleForumMembership,
  toggleForumMembershipRemote,
  transferForumAdmin,
  transferForumAdminRole,
  updateForum,
  updateForumRemote,
} from "./forums.mutations";
export {
  getForumCommunicationItems,
  getForumNewsItems,
  listForumNewsItems,
  getForumOpinionItems,
  listForumOpinionItems,
  getForumOpinions,
  listForumOpinions,
  getForumPublications,
  listForumPublications,
  publishForumCommunication,
  publishForumDraftOpinion,
  publishForumDraftPublication,
  reportForumContent,
  createForumContentReport,
} from "./forums.content";

export { buildForumHomePostData, decorateForumNewsForPost } from "./forums.homePost";
export { canWriteForums, listForumHomePosts, listForumPosts, listJoinedForums, mapForumSummary } from "./forums.api";
