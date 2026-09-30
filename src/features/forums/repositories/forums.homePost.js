import { formatRelativeTime } from "@/utils/date";
import { resolvePublishedAt, toPublishedTimestamp } from "@/contracts/dateResolution";
import { getForumsByMemberHandle } from "./forums.selectors";
import { getForumPublications } from "./forums.content";
import { getInitials } from "@/utils/text";
/**
 * Adds relative time labels to a forum post comment and its direct replies.
 *
 * Home post consumers still expect the legacy `time` display field, while the
 * canonical data source stores dates under the `publishedAt` contract.
 *
 * @param {Object} comment - Comment record following the global comment model.
 * @param {number|Date} nowRef - Reference time used for deterministic formatting.
 * @returns {Object} Decorated comment with `time` on itself and replies.
 */
export const decorateForumComment = (comment, nowRef) => ({
  ...comment,
  time: formatRelativeTime(resolvePublishedAt(comment), { now: nowRef }),
  replies: (comment.replies ?? []).map((reply) => ({
    ...reply,
    time: formatRelativeTime(resolvePublishedAt(reply), { now: nowRef }),
  })),
});

/**
 * Adds home-post display fields to a forum news item.
 *
 * @param {Object} news - Forum-scoped news record.
 * @param {number|Date} nowRef - Reference time used for deterministic formatting.
 * @returns {Object} News record decorated with relative `time` fields.
 */
export const decorateForumNewsForPost = (news, nowRef) => ({
  ...news,
  time: formatRelativeTime(resolvePublishedAt(news), { now: nowRef }),
  comments: (news.comments ?? []).map((comment) => decorateForumComment(comment, nowRef)),
});

/**
 * Builds the Forums slice shown in the Home post.
 *
 * Returns the current user's joined forums, the optional active forum filter,
 * forum selector items, and a deduplicated newest-first news post.
 *
 * @param {Object} config - Home post build config.
 * @param {string} config.currentUserHandle - Current user handle.
 * @param {string|null} [config.activeForumPostId=null] - Optional forum id filter.
 * @param {number|Date} [config.nowRef=Date.now()] - Reference time for relative labels.
 * @returns {Object} Home post data for Forums:
 *   - forumsHomeForums: joined forums
 *   - activeForumPost: active forum record or null
 *   - postForumItems: compact selector records
 *   - homePostNews: decorated news list
 */
export function buildForumHomePostData({ currentUserHandle, activeForumPostId = null, nowRef = Date.now() }) {
  const forumsHomeForums = getForumsByMemberHandle(currentUserHandle);
  const activeForumPost = activeForumPostId
    ? forumsHomeForums.find((forum) => forum.id === activeForumPostId) ?? null
    : null;

  const postForumItems = forumsHomeForums.map((forum) => ({
    id: forum.id,
    displayName: forum.title,
    initials: getInitials(forum.title),
    avatarUrl: forum.bannerUrl,
  }));

  const targetForumIds = activeForumPostId
    ? [activeForumPostId]
    : forumsHomeForums.map((forum) => forum.id);

  const index = new Map();
  targetForumIds.forEach((forumId) => {
    getForumPublications(forumId).forEach((news) => {
      if (!news?.id || index.has(news.id)) {
        return;
      }
      index.set(news.id, decorateForumNewsForPost(news, nowRef));
    });
  });

  const homePostNews = Array.from(index.values()).sort((a, b) => toPublishedTimestamp(b) - toPublishedTimestamp(a));

  return {
    forumsHomeForums,
    activeForumPost,
    postForumItems,
    homePostNews,
  };
}
