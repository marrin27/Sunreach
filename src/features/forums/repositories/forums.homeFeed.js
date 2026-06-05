import { formatRelativeTime } from "../../../utils/date";
import { resolveNewsedAt, toNewsTimestamp } from "../../../repositories/shared/dateContract";
import { getForosByMemberHandle } from "./forums.selectors";
import { getForoPublications } from "./forums.content";

/**
 * Adds relative time labels to a forum feed comment and its direct replies.
 *
 * Home feed consumers still expect the legacy `time` display field, while the
 * canonical data source stores dates under the `newsedAt` contract.
 *
 * @param {Object} comment - Comment record following the global comment model.
 * @param {number|Date} nowRef - Reference time used for deterministic formatting.
 * @returns {Object} Decorated comment with `time` on itself and replies.
 */
export const decorateForumComment = (comment, nowRef) => ({
  ...comment,
  time: formatRelativeTime(resolveNewsedAt(comment), { now: nowRef }),
  replies: (comment.replies ?? []).map((reply) => ({
    ...reply,
    time: formatRelativeTime(resolveNewsedAt(reply), { now: nowRef }),
  })),
});

/**
 * Adds home-feed display fields to a forum news item.
 *
 * @param {Object} news - Forum-scoped news record.
 * @param {number|Date} nowRef - Reference time used for deterministic formatting.
 * @returns {Object} News record decorated with relative `time` fields.
 */
export const decorateForumNewsForFeed = (news, nowRef) => ({
  ...news,
  time: formatRelativeTime(resolveNewsedAt(news), { now: nowRef }),
  comments: (news.comments ?? []).map((comment) => decorateForumComment(comment, nowRef)),
});

/**
 * Builds the Forums slice shown in the Home feed.
 *
 * Returns the current user's joined forums, the optional active forum filter,
 * forum selector items, and a deduplicated newest-first news feed.
 *
 * @param {Object} config - Home feed build config.
 * @param {string} config.currentUserHandle - Current profile handle.
 * @param {string|null} [config.activeForumFeedId=null] - Optional forum id filter.
 * @param {number|Date} [config.nowRef=Date.now()] - Reference time for relative labels.
 * @returns {Object} Home feed data for Forums:
 *   - forosHomeForums: joined forums
 *   - activeForumFeed: active forum record or null
 *   - feedForumItems: compact selector records
 *   - homeFeedNews: decorated news list
 */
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
