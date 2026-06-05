/**
 * Public repository barrel for the Forums feature domain.
 *
 * Consumers outside `features/forums/repositories` should import from this
 * module instead of reaching into selectors, mutations, seed data, or content
 * helpers directly. The underlying files remain implementation details of the
 * simulated Forums backend.
 */
export { MAX_FORUM_RULES } from "./forums.constants";
export { FOROS_FEATURED_SOURCES, FORUM_ROLE } from "./forums.seed";
export {
  canCreateOrJoinMoreForums,
  getAllForos,
  listAllForos,
  getForoById,
  fetchForoById,
  getForoByRouteOrId,
  getForoByRouteId,
  getForoRules,
  getForosByMemberHandle,
  getForosForTab,
  listForosForTab,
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
  getForoCommunicationItems,
  getForoNewsItems,
  listForoNewsItems,
  getForoOpinionItems,
  listForoOpinionItems,
  getForoOpinions,
  listForoOpinions,
  getForoPublications,
  listForoPublications,
  publishForoCommunication,
  publishForoDraftOpinion,
  publishForoDraftPublication,
  reportForumContent,
  createForumContentReport,
} from "./forums.content";

export { buildForumHomeFeedData, decorateForumNewsForFeed } from "./forums.homeFeed";
