/**
 * Public repository barrel for the Forums feature domain.
 *
 * Consumers outside `features/forums/repositories` should import from this
 * module instead of reaching into selectors, mutations, seed data, or content
 * helpers directly. The underlying files remain implementation details of the
 * simulated Forums backend.
 */
export { MAX_FORUM_RULES } from "./constants";
export { FOROS_FEATURED_SOURCES, FORUM_ROLE } from "./seed";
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
} from "./selectors";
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
} from "./mutations";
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
} from "./content";

export { buildForumHomeFeedData, decorateForumNewsForFeed } from "./homeFeed";
