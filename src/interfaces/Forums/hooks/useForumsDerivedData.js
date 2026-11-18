import { useMemo } from "react";

import {
  buildForumHomePostData,
  getForumById,
  getForumCommunicationItems,
  getForumNewsItems,
  getForumOpinionItems,
  getForumsForTab,
  getForumRoleForHandle,
  MAX_FORUM_RULES,
} from "@/features/forums/repositories";
import { FORUMS_TOPIC_FILTERS } from "../feature-data/forums.config";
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
 * In real API mode the data comes from `GET /forums`, `GET /forums/{id}/posts`
 * and `GET /posts?source=forums`. Members, rules and roles have no backend
 * endpoint yet, so they stay empty instead of falling back to mock data.
 *
 * @param {Object} config - Derived data config.
 * @param {string} config.currentUserHandle - Current profile handle.
 * @param {number} config.forumContentVersion - Version token for repository mutations.
 * @param {string|null} config.activeForumPostId - Active Home post forum filter.
 * @param {string} config.activeTopicFilter - Active suggested-forums topic id.
 * @param {string} config.activeTab - Active Forums overview tab.
 * @param {string} config.submittedSearchQuery - Submitted forum search query.
 * @param {string|null} config.activeForumId - Active forum detail id.
 * @returns {Object} Derived forum collections and active forum metadata.
 */
export default function useForumsDerivedData({
  currentUserHandle,
  activeForumPostId,
  activeTopicFilter,
  activeTab,
  submittedSearchQuery,
  activeForumId,
}) {
  const repositoryData = useForumsRepositoryData({ activeForumId });
  const isRealMode = repositoryData.isRealMode;

  const forumHomePostData = useMemo(
    () => buildForumHomePostData({ currentUserHandle, activeForumPostId, nowRef: Date.now() }),
    [activeForumPostId, currentUserHandle]
  );

  const mockForumsHomeForums = forumHomePostData.forumsHomeForums;

  const forumsHomeForums = isRealMode ? repositoryData.forums : mockForumsHomeForums;

  const suggestedForums = useMemo(() => {
    if (isRealMode) {
      return repositoryData.forums;
    }

    const selectedTopic = FORUMS_TOPIC_FILTERS.find((topic) => topic.id === activeTopicFilter);
    return getForumsForTab(selectedTopic?.sourceTab ?? "for-you");
  }, [activeTopicFilter, isRealMode, repositoryData.forums]);

  const forumsForSearch = activeTab === "home" || activeTab === "my-forums" ? forumsHomeForums : suggestedForums;

  const searchedForums = useMemo(
    () => filterForumsByQuery(forumsForSearch, submittedSearchQuery),
    [forumsForSearch, submittedSearchQuery]
  );

  const activeForum = useMemo(() => {
    if (isRealMode) {
      return (
        repositoryData.forums.find(
          (forum) =>
            forum.id === activeForumId || forum.routeId === activeForumId
        ) ?? null
      );
    }

    return getForumById(activeForumId);
  }, [activeForumId, isRealMode, repositoryData.forums]);

  const activeForumOpinionItems = isRealMode
    ? repositoryData.forumOpinions
    : getForumOpinionItems(activeForumId);
  const activeForumNews = isRealMode
    ? repositoryData.forumPosts
    : getForumNewsItems(activeForumId);
  const activeForumCommunications = isRealMode
    ? []
    : getForumCommunicationItems(activeForumId);
  const currentForumRole = isRealMode
    ? null
    : getForumRoleForHandle(activeForumId, currentUserHandle);
  const activeForumRules = useMemo(
    () => (Array.isArray(activeForum?.rules) ? activeForum.rules.slice(0, MAX_FORUM_RULES) : []),
    [activeForum?.rules]
  );

  return {
    forumsHomeForums,
    activeForumPost: forumHomePostData.activeForumPost,
    postForumItems: forumHomePostData.postForumItems,
    homePostNews: isRealMode ? repositoryData.homePosts : forumHomePostData.homePostNews,
    suggestedForums,
    searchedForums,
    activeForum,
    activeForumOpinionItems,
    activeForumNews,
    activeForumCommunications,
    currentForumRole,
    activeForumRules,
    isLoadingForums: repositoryData.isLoadingForums,
    isLoadingForumPosts: repositoryData.isLoadingForumPosts,
    forumsError: repositoryData.forumsError ?? repositoryData.homePostsError ?? repositoryData.forumPostsError,
  };
}