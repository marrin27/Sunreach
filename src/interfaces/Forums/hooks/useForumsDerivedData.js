import { useMemo } from "react";

import { buildForumHomeFeedData, getForoById, getForoCommunicationItems, getForoNewsItems, getForoOpinionItems, getForosForTab, getForumRoleForHandle, MAX_FORUM_RULES } from "../../../features/forums/repositories";
import { FORUMS_TOPIC_FILTERS } from "../feature-data/forums.config";

/**
 * Derives repository-backed data needed by the Forums interface.
 *
 * This hook centralizes forum feed projections, search results, selected Home
 * news, active forum detail data, user role, and bounded rules so the controller
 * does not duplicate repository reads across render branches.
 *
 * @param {Object} config - Derived data config.
 * @param {string} config.currentUserHandle - Current profile handle.
 * @param {number} config.forumContentVersion - Version token for repository mutations.
 * @param {string|null} config.activeForumFeedId - Active Home feed forum filter.
 * @param {string} config.activeTopicFilter - Active suggested-forums topic id.
 * @param {string} config.activeTab - Active Forums overview tab.
 * @param {string} config.submittedSearchQuery - Submitted forum search query.
 * @param {string|null} config.selectedNewsId - Selected Home news id.
 * @param {string|null} config.activeForumId - Active forum detail id.
 * @returns {Object} Derived forum collections and active forum metadata.
 */
export default function useForumsDerivedData({
  currentUserHandle,
  forumContentVersion,
  activeForumFeedId,
  activeTopicFilter,
  activeTab,
  submittedSearchQuery,
  selectedNewsId,
  activeForumId,
}) {
  const forumHomeFeedData = useMemo(
    () => buildForumHomeFeedData({ currentUserHandle, activeForumFeedId, nowRef: Date.now() }),
    [activeForumFeedId, currentUserHandle]
  );
  const { forosHomeForums: forumsHomeForums, activeForumFeed, feedForumItems, homeFeedNews } = forumHomeFeedData;

  const selectedHomeNews = useMemo(
    () => homeFeedNews.find((news) => news.id === selectedNewsId) ?? null,
    [homeFeedNews, selectedNewsId]
  );

  const suggestedForums = useMemo(() => {
    const selectedTopic = FORUMS_TOPIC_FILTERS.find((topic) => topic.id === activeTopicFilter);
    return getForosForTab(selectedTopic?.sourceTab ?? "para-ti");
  }, [activeTopicFilter]);

  const forumsForSearch = activeTab === "home" || activeTab === "my-forums" ? forumsHomeForums : suggestedForums;

  const searchedForums = useMemo(() => {
    const normalizedQuery = submittedSearchQuery.trim().toLowerCase();
    if (!normalizedQuery) {
      return [];
    }

    return forumsForSearch.filter((forum) => {
      const title = forum.title?.toLowerCase() ?? "";
      const description = forum.description?.toLowerCase() ?? "";
      return title.includes(normalizedQuery) || description.includes(normalizedQuery);
    });
  }, [forumsForSearch, submittedSearchQuery]);

  const activeForum = useMemo(() => getForoById(activeForumId), [activeForumId]);
  const activeForumOpinionItems = getForoOpinionItems(activeForumId);
  const activeForumNews = getForoNewsItems(activeForumId);
  const activeForumCommunications = getForoCommunicationItems(activeForumId);
  const currentForumRole = getForumRoleForHandle(activeForumId, currentUserHandle);
  const activeForumRules = useMemo(
    () => (Array.isArray(activeForum?.rules) ? activeForum.rules.slice(0, MAX_FORUM_RULES) : []),
    [activeForum?.rules]
  );

  return {
    forumsHomeForums,
    activeForumFeed,
    feedForumItems,
    homeFeedNews,
    selectedHomeNews,
    suggestedForums,
    searchedForums,
    activeForum,
    activeForumOpinionItems,
    activeForumNews,
    activeForumCommunications,
    currentForumRole,
    activeForumRules,
  };
}
