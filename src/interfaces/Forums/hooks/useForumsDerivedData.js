import { useMemo } from "react";

import { buildForumHomePostData, getForumById, getForumCommunicationItems, getForumNewsItems, getForumOpinionItems, getForumsForTab, getForumRoleForHandle, MAX_FORUM_RULES } from "@/features/forums/repositories";
import { FORUMS_TOPIC_FILTERS } from "../feature-data/forums.config";

/**
 * Derives repository-backed data needed by the Forums interface.
 *
 * This hook centralizes forum post projections, search results, selected Home
 * news, active forum detail data, user role, and bounded rules so the controller
 * does not duplicate repository reads across render branches.
 *
 * @param {Object} config - Derived data config.
 * @param {string} config.currentUserHandle - Current profile handle.
 * @param {number} config.forumContentVersion - Version token for repository mutations.
 * @param {string|null} config.activeForumPostId - Active Home post forum filter.
 * @param {string} config.activeTopicFilter - Active suggested-forums topic id.
 * @param {string} config.activeTab - Active Forums overview tab.
 * @param {string} config.submittedSearchQuery - Submitted forum search query.
 * @param {string|null} config.selectedNewsId - Selected Home news id.
 * @param {string|null} config.activeForumId - Active forum detail id.
 * @returns {Object} Derived forum collections and active forum metadata.
 */
export default function useForumsDerivedData({
  currentUserHandle,
  activeForumPostId,
  activeTopicFilter,
  activeTab,
  submittedSearchQuery,
  selectedNewsId,
  activeForumId,
}) {
  const forumHomePostData = useMemo(
    () => buildForumHomePostData({ currentUserHandle, activeForumPostId, nowRef: Date.now() }),
    [activeForumPostId, currentUserHandle]
  );
  const { forumsHomeForums: forumsHomeForums, activeForumPost, postForumItems, homePostNews } = forumHomePostData;

  const selectedHomeNews = useMemo(
    () => homePostNews.find((news) => news.id === selectedNewsId) ?? null,
    [homePostNews, selectedNewsId]
  );

  const suggestedForums = useMemo(() => {
    const selectedTopic = FORUMS_TOPIC_FILTERS.find((topic) => topic.id === activeTopicFilter);
    return getForumsForTab(selectedTopic?.sourceTab ?? "for-you");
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

  const activeForum = useMemo(() => getForumById(activeForumId), [activeForumId]);
  const activeForumOpinionItems = getForumOpinionItems(activeForumId);
  const activeForumNews = getForumNewsItems(activeForumId);
  const activeForumCommunications = getForumCommunicationItems(activeForumId);
  const currentForumRole = getForumRoleForHandle(activeForumId, currentUserHandle);
  const activeForumRules = useMemo(
    () => (Array.isArray(activeForum?.rules) ? activeForum.rules.slice(0, MAX_FORUM_RULES) : []),
    [activeForum?.rules]
  );

  return {
    forumsHomeForums,
    activeForumPost,
    postForumItems,
    homePostNews,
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
