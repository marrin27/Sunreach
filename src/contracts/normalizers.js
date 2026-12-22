import { withPublishedAt } from "./dateResolution";
import { getInitials } from "@/utils/text";

/**
 * Returns a plain object or an empty object for invalid input.
 *
 * @param {*} value - Candidate value.
 * @returns {Object} Plain object value or empty fallback.
 */
function toObject(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}

/**
 * Returns an array or an empty array for invalid input.
 *
 * @param {*} value - Candidate value.
 * @returns {Array} Array value or empty fallback.
 */
function toArray(value) {
  return Array.isArray(value) ? value : [];
}

function normalizeHandleValue(handle = "") {
  const safeHandle = String(handle ?? "").trim();
  if (!safeHandle) return "";
  return safeHandle.startsWith("@") ? safeHandle.slice(1) : safeHandle;
}

/**
 * Normalizes news engagement stats into numeric counters.
 *
 * @param {Object} [stats={}] - Raw stats object.
 * @returns {Object} Stats object with replies, retweets, likes, dislikes, and views.
 */
export function normalizeNewsStats(stats = {}) {
  const safeStats = toObject(stats);
  return {
    replies: Number(safeStats.replies ?? 0),
    retweets: Number(safeStats.retweets ?? 0),
    likes: Number(safeStats.likes ?? 0),
    dislikes: Number(safeStats.dislikes ?? 0),
    views: Number(safeStats.views ?? 0),
  };
}

/**
 * Normalizes media/link attachments into array-backed collections.
 *
 * @param {Object} [attachments={}] - Raw attachments object.
 * @returns {Object} Attachments with `media` and `links` arrays.
 */
function normalizeAttachments(attachments = {}) {
  const safeAttachments = toObject(attachments);

  return {
    media: toArray(safeAttachments.media),
    links: toArray(safeAttachments.links),
  };
}

/**
 * Normalizes a comment into the global comment contract.
 *
 * @param {Object} [comment={}] - Raw comment-like record.
 * @returns {Object} Comment with identity fields, `publishedAt`, counters, and normalized replies.
 */
export function normalizeCommentShape(comment = {}) {
  const { initials: _legacyInitials, ...safeComment } = toObject(comment);
  const normalized = withPublishedAt({
    ...safeComment,
    id: String(safeComment.id ?? ""),
    displayName: safeComment.displayName ?? "",
    handle: normalizeHandleValue(safeComment.handle),
    avatarUrl: safeComment.avatarUrl ?? null,
    text: safeComment.text ?? "",
    likes: Number(safeComment.likes ?? 0),
    dislikes: Number(safeComment.dislikes ?? 0),
    replies: toArray(safeComment.replies).map(normalizeCommentShape),
  });

  if (safeComment.attachments) {
    normalized.attachments = {
      media: toArray(safeComment.attachments.media),
      links: toArray(safeComment.attachments.links),
    };
  }

  return normalized;
}

/**
 * Normalizes a news item into the global news contract.
 *
 * @param {Object} [news={}] - Raw news-like record.
 * @returns {Object} News item with identity fields, `publishedAt`, stats, comments, and attachments.
 */
export function normalizeNewsShape(news = {}) {
  const { initials: _legacyInitials, ...safeNews } = toObject(news);
  return withPublishedAt({
    ...safeNews,
    id: String(safeNews.id ?? ""),
    displayName: safeNews.displayName ?? "",
    handle: normalizeHandleValue(safeNews.handle),
    avatarUrl: safeNews.avatarUrl ?? null,
    tone: safeNews.tone ?? "",
    text: safeNews.text ?? "",
    media: safeNews.media ?? null,
    stats: normalizeNewsStats(safeNews.stats),
    comments: toArray(safeNews.comments).map(normalizeCommentShape),
    attachments: normalizeAttachments(safeNews.attachments),
  });
}

/**
 * Normalizes a user into the canonical user contract.
 *
 * @param {Object} [user={}] - Raw user-like record.
 * @returns {Object} User with required identity, stats, collections, and timeline fields.
 */
export function normalizeUserShape(user = {}) {
  const { initials: _legacyInitials, ...safeUser } = toObject(user);
  return {
    ...safeUser,
    id: String(safeUser.id ?? safeUser._id ?? ""),
    displayName: safeUser.displayName ?? "",
    handle: normalizeHandleValue(safeUser.handle),
    initials: getInitials(safeUser.displayName ?? ""),
    avatarUrl: safeUser.avatarUrl ?? null,
    coverImage: safeUser.coverImage ?? null,
    coverAlt: safeUser.coverAlt ?? "",
    bio: safeUser.bio ?? "",
    location: safeUser.location ?? "",
    website: safeUser.website ?? "",
    joined: safeUser.joined ?? "",
    stats: {
      following: Number(safeUser.stats?.following ?? 0),
      followers: Number(safeUser.stats?.followers ?? 0),
      posts: Number(safeUser.stats?.posts ?? 0),
      forumMemberships: Number(safeUser.stats?.forumMemberships ?? 0),
    },
    highlights: toArray(safeUser.highlights),
    mutualConnections: toArray(safeUser.mutualConnections),
    recommendedUsers: toArray(safeUser.recommendedUsers),
    timeline: toArray(safeUser.timeline).map(normalizeNewsShape),
  };
}

/**
 * Normalizes a list into the shared list contract.
 *
 * @param {Object} [list={}] - Raw list-like record.
 * @returns {Object} List with string ids, visibility, creator object, and normalized news.
 */
export function normalizeListShape(list = {}) {
  const safeList = toObject(list);
  return {
    ...safeList,
    id: String(safeList.id ?? ""),
    routeId: String(safeList.routeId ?? safeList.id ?? ""),
    name: safeList.name ?? "",
    description: safeList.description ?? "",
    visibility: safeList.visibility ?? "public",
    createdBy: {
      ...toObject(safeList.createdBy),
      handle: normalizeHandleValue(toObject(safeList.createdBy).handle),
    },
    news: toArray(safeList.news).map(normalizeNewsShape),
  };
}

/**
 * Normalizes a notification into the shared notification contract.
 *
 * @param {Object} [notification={}] - Raw notification-like record.
 * @returns {Object} Notification with identity, target ids, content text, and `occurredAt`.
 */
export function normalizeNotificationShape(notification = {}) {
  const safeNotification = toObject(notification);
  const { publishedAt: _legacyPublishedAt, updatedAt: _legacyUpdatedAt, ...rest } = safeNotification;
  const occurredAt = safeNotification.occurredAt ?? safeNotification.publishedAt ?? null;
  return {
    ...rest,
    id: String(safeNotification.id ?? ""),
    type: safeNotification.type ?? "all",
    handle: normalizeHandleValue(safeNotification.handle),
    eventText: safeNotification.eventText ?? "",
    contentText: safeNotification.contentText ?? "",
    targetNewsId: safeNotification.targetNewsId ?? null,
    targetCommentId: safeNotification.targetCommentId ?? null,
    targetReplyId: safeNotification.targetReplyId ?? null,
    occurredAt,
  };
}
