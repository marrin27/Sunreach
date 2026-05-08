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
  getForoById,
  getForoByRouteOrId,
  getForoByRouteId,
  getForoRules,
  getForosByMemberHandle,
  getForosForTab,
  getForumMemberLimit,
  getForumRoleForHandle,
} from "./selectors";
export {
  createForum,
  moderateForumMember,
  setForumMemberRole,
  toggleForumMembership,
  transferForumAdmin,
  updateForum,
} from "./mutations";
export {
  getForoCommunicationItems,
  getForoNewsItems,
  getForoOpinionItems,
  getForoOpinions,
  getForoPublications,
  publishForoCommunication,
  publishForoDraftOpinion,
  publishForoDraftPublication,
  reportForumContent,
} from "./content";

export { buildForumHomeFeedData, decorateForumNewsForFeed } from "./homeFeed";
