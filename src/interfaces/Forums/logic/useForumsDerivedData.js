import { useMemo } from "react";

import { getForoById, getForoCommunicationItems, getForoNewsItems, getForoOpinionItems, getForoPublications, getForosByMemberHandle, getForosForTab, getForumRoleForHandle } from "../../../shared/repositories/forum";
import { FOROS_TOPIC_FILTERS, MAX_FORUM_RULES } from "../forums.constants";
import { decoratePost } from "./forumsLogic.helpers";

export default function useForumsDerivedData({
  currentUserHandle,
  forumContentVersion,
  activeForumFeedId,
  activeTopicFilter,
  activeTab,
  submittedSearchQuery,
  selectedPostId,
  activeForumId,
}) {
  const forosHomeForums = useMemo(() => {
    void forumContentVersion;
    return getForosByMemberHandle(currentUserHandle);
  }, [currentUserHandle, forumContentVersion]);

  const activeForumFeed = useMemo(() => {
    if (!activeForumFeedId) {
      return null;
    }
    return forosHomeForums.find((forum) => forum.id === activeForumFeedId) ?? null;
  }, [activeForumFeedId, forosHomeForums]);

  const feedForumItems = useMemo(
    () =>
      forosHomeForums.map((forum) => ({
        id: forum.id,
        displayName: forum.title,
        initials: forum.title
          .split(" ")
          .slice(0, 2)
          .map((token) => token[0])
          .join("")
          .toUpperCase(),
        avatarUrl: forum.bannerUrl,
      })),
    [forosHomeForums]
  );

  const homeFeedPosts = useMemo(() => {
    const nowRef = Date.now();
    const targetForumIds = activeForumFeedId ? [activeForumFeedId] : forosHomeForums.map((forum) => forum.id);

    const index = new Map();
    targetForumIds.forEach((forumId) => {
      getForoPublications(forumId).forEach((post) => {
        if (!post?.id || index.has(post.id)) {
          return;
        }
        index.set(post.id, decoratePost(post, nowRef));
      });
    });

    return Array.from(index.values()).sort((a, b) => new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime());
  }, [activeForumFeedId, forosHomeForums]);

  const selectedHomePost = useMemo(
    () => homeFeedPosts.find((post) => post.id === selectedPostId) ?? null,
    [homeFeedPosts, selectedPostId]
  );

  const suggestedForums = useMemo(() => {
    const selectedTopic = FOROS_TOPIC_FILTERS.find((topic) => topic.id === activeTopicFilter);
    return getForosForTab(selectedTopic?.sourceTab ?? "para-ti");
  }, [activeTopicFilter]);

  const forumsForSearch = activeTab === "inicio" || activeTab === "mis-foros" ? forosHomeForums : suggestedForums;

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
    forosHomeForums,
    activeForumFeed,
    feedForumItems,
    homeFeedPosts,
    selectedHomePost,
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
