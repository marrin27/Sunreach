import { useMemo } from "react";

import { buildForumHomeFeedData, getForoById, getForoCommunicationItems, getForoNewsItems, getForoOpinionItems, getForosForTab, getForumRoleForHandle, MAX_FORUM_RULES } from "../../../features/forums/repositories/forum";
import { FORUMS_TOPIC_FILTERS } from "../feature-data/forums.config";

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
