import { withNewsedAt } from "./dateContract";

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

/**
 * Normalizes news engagement stats into numeric counters.
 *
 * @param {Object} [stats={}] - Raw stats object.
 * @returns {Object} Stats object with replies, retweets, likes, dislikes, and views.
 */
function normalizeNewsStats(stats = {}) {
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
 * @returns {Object} Comment with identity fields, `newsedAt`, counters, and normalized replies.
 */
export function normalizeCommentShape(comment = {}) {
  const safeComment = toObject(comment);
  const normalized = withNewsedAt({
    ...safeComment,
    id: String(safeComment.id ?? ""),
    displayName: safeComment.displayName ?? "",
    handle: safeComment.handle ?? "",
    initials: safeComment.initials ?? "",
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
 * @returns {Object} News item with identity fields, `newsedAt`, stats, comments, and attachments.
 */
export function normalizeNewsShape(news = {}) {
  const safeNews = toObject(news);
  return withNewsedAt({
    ...safeNews,
    id: String(safeNews.id ?? ""),
    displayName: safeNews.displayName ?? "",
    handle: safeNews.handle ?? "",
    initials: safeNews.initials ?? "",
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
 * Normalizes a profile into the canonical profile contract.
 *
 * @param {Object} [profile={}] - Raw profile-like record.
 * @returns {Object} Profile with required identity, stats, collections, and timeline fields.
 */
export function normalizeProfileShape(profile = {}) {
  const safeProfile = toObject(profile);
  return {
    ...safeProfile,
    id: String(safeProfile.id ?? safeProfile._id ?? ""),
    displayName: safeProfile.displayName ?? "",
    handle: safeProfile.handle ?? "",
    initials: safeProfile.initials ?? "",
    avatarUrl: safeProfile.avatarUrl ?? null,
    avatarColor: safeProfile.avatarColor ?? null,
    coverImage: safeProfile.coverImage ?? null,
    coverAlt: safeProfile.coverAlt ?? "",
    bio: safeProfile.bio ?? "",
    location: safeProfile.location ?? "",
    website: safeProfile.website ?? "",
    joined: safeProfile.joined ?? "",
    stats: {
      following: Number(safeProfile.stats?.following ?? 0),
      followers: Number(safeProfile.stats?.followers ?? 0),
      news: Number(safeProfile.stats?.news ?? 0),
      highlights: Number(safeProfile.stats?.highlights ?? 0),
      forumMemberships: Number(safeProfile.stats?.forumMemberships ?? 0),
    },
    highlights: toArray(safeProfile.highlights),
    mutualConnections: toArray(safeProfile.mutualConnections),
    recommendedProfiles: toArray(safeProfile.recommendedProfiles),
    timeline: toArray(safeProfile.timeline).map(normalizeNewsShape),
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
    createdBy: toObject(safeList.createdBy),
    news: toArray(safeList.news).map(normalizeNewsShape),
  };
}

/**
 * Normalizes a notification into the shared notification contract.
 *
 * @param {Object} [notification={}] - Raw notification-like record.
 * @returns {Object} Notification with identity, target ids, content text, and `newsedAt`.
 */
export function normalizeNotificationShape(notification = {}) {
  const safeNotification = toObject(notification);
  return withNewsedAt({
    ...safeNotification,
    id: String(safeNotification.id ?? ""),
    type: safeNotification.type ?? "all",
    handle: safeNotification.handle ?? "",
    eventText: safeNotification.eventText ?? "",
    contentText: safeNotification.contentText ?? "",
    targetNewsId: safeNotification.targetNewsId ?? null,
    targetCommentId: safeNotification.targetCommentId ?? null,
  });
}
