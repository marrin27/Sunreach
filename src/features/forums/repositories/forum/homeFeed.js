import { formatRelativeTime } from "../../../../shared/utils/date";
import { resolveNewsedAt, toNewsTimestamp } from "../../../../shared/repositories/utils/dateContract";
import { getForosByMemberHandle } from "./selectors";
import { getForoPublications } from "./content";

export const decorateForumComment = (comment, nowRef) => ({
  ...comment,
  time: formatRelativeTime(resolveNewsedAt(comment), { now: nowRef }),
  replies: (comment.replies ?? []).map((reply) => ({
    ...reply,
    time: formatRelativeTime(resolveNewsedAt(reply), { now: nowRef }),
  })),
});

export const decorateForumNewsForFeed = (news, nowRef) => ({
  ...news,
  time: formatRelativeTime(resolveNewsedAt(news), { now: nowRef }),
  comments: (news.comments ?? []).map((comment) => decorateForumComment(comment, nowRef)),
});

export function buildForumHomeFeedData({ currentUserHandle, activeForumFeedId = null, nowRef = Date.now() }) {
  const forosHomeForums = getForosByMemberHandle(currentUserHandle);
  const activeForumFeed = activeForumFeedId
    ? forosHomeForums.find((forum) => forum.id === activeForumFeedId) ?? null
    : null;

  const feedForumItems = forosHomeForums.map((forum) => ({
    id: forum.id,
    displayName: forum.title,
    initials: forum.title
      .split(" ")
      .slice(0, 2)
      .map((token) => token[0])
      .join("")
      .toUpperCase(),
    avatarUrl: forum.bannerUrl,
  }));

  const targetForumIds = activeForumFeedId
    ? [activeForumFeedId]
    : forosHomeForums.map((forum) => forum.id);

  const index = new Map();
  targetForumIds.forEach((forumId) => {
    getForoPublications(forumId).forEach((news) => {
      if (!news?.id || index.has(news.id)) {
        return;
      }
      index.set(news.id, decorateForumNewsForFeed(news, nowRef));
    });
  });

  const homeFeedNews = Array.from(index.values()).sort((a, b) => toNewsTimestamp(b) - toNewsTimestamp(a));

  return {
    forosHomeForums,
    activeForumFeed,
    feedForumItems,
    homeFeedNews,
  };
}
