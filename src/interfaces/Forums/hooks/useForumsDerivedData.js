import { useMemo } from "react";

import { buildForumHomePostData, MAX_FORUM_RULES } from "@/features/forums/repositories";
import useForumsRepositoryData from "./useForumsRepositoryData";

function filterForumsByQuery(forums, query) {
  const normalizedQuery = String(query ?? "").trim().toLowerCase();
  if (!normalizedQuery) {
    return [];
  }

  return forums.filter((forum) => {
    const title = forum.title?.toLowerCase() ?? "";
    const description = forum.description?.toLowerCase() ?? "";
    return title.includes(normalizedQuery) || description.includes(normalizedQuery);
  });
}

/**
 * Derives repository-backed data needed by the Forums interface.
 *
 * This hook centralizes forum post projections, search results, active forum
 * detail data, user role, and bounded rules so the controller
 * does not duplicate repository reads across render branches.
 *
 * Data comes from `GET /forums`, `GET /forums/discover`, `GET /forums/{id}`,
 * `GET /forums/{id}/posts` and `GET /posts?source=forums`. Members, rules and
 * roles have no backend endpoint yet, so they stay empty.
 *
 * @param {Object} config - Derived data config.
 * @param {string|null} config.activeForumPostId - Active Home post forum filter.
 * @param {string} config.activeTab - Active Forums overview tab.
 * @param {string} config.submittedSearchQuery - Submitted forum search query.
 * @param {string|null} config.activeForumId - Active forum detail id.
 * @returns {Object} Derived forum collections and active forum metadata.
 */
export default function useForumsDerivedData({
  activeForumPostId,
  activeTab,
  submittedSearchQuery,
  activeForumId,
}) {
  const repositoryData = useForumsRepositoryData({ activeForumId });

  const forumHomePostData = useMemo(
    () => buildForumHomePostData({ forums: repositoryData.forums, activeForumPostId }),
    [activeForumPostId, repositoryData.forums]
  );

  const forumsHomeForums = forumHomePostData.forumsHomeForums;
  // The backend has no topic taxonomy: suggestions are the forums the user has
  // not joined yet, whatever the topic filter.
  const suggestedForums = repositoryData.discoverForums;

  const forumsForSearch = activeTab === "home" || activeTab === "my-forums" ? forumsHomeForums : suggestedForums;

  const searchedForums = useMemo(
    () => filterForumsByQuery(forumsForSearch, submittedSearchQuery),
    [forumsForSearch, submittedSearchQuery]
  );

  const activeForum = repositoryData.activeForum;

  const activeForumOpinionItems = repositoryData.forumOpinions;
  const activeForumNews = repositoryData.forumPosts;
  const activeForumCommunications = [];
  const currentForumRole = null;
  const activeForumRules = useMemo(
    () => (Array.isArray(activeForum?.rules) ? activeForum.rules.slice(0, MAX_FORUM_RULES) : []),
    [activeForum?.rules]
  );

  return {
    forumsHomeForums,
    activeForumPost: forumHomePostData.activeForumPost,
    postForumItems: forumHomePostData.postForumItems,
    homePostNews: repositoryData.homePosts,
    suggestedForums,
    searchedForums,
    activeForum,
    activeForumOpinionItems,
    activeForumNews,
    activeForumCommunications,
    currentForumRole,
    activeForumRules,
    isResolvingActiveForum: repositoryData.isResolvingActiveForum,
    isLoadingForums: repositoryData.isLoadingForums,
    isLoadingForumPosts: repositoryData.isLoadingForumPosts,
    forumsError: repositoryData.forumsError ?? repositoryData.homePostsError ?? repositoryData.forumPostsError,
  };
}