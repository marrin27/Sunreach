/**
 * Domain access layer for Notifications data.
 *
 * Notification templates reference existing news, comments, replies, and
 * users. This repository resolves those references into navigable notification
 * records without letting the UI invent notification payloads.
 */
import { getNewsPool } from "@/features/posts/repositories/news-source";
import {
  adaptCanonicalPostToMockNews,
  canonicalUsersById,
  getCanonicalCommentById,
  getCanonicalPostById,
  NOTIFICATION_NEWS_SEED_DATE,
  NOTIFICATION_SOURCE_HANDLES,
  NOTIFICATION_TEMPLATES,
} from "./notification.mock";
import { hydrateUserCollection } from "@/contracts/hydration";
import { normalizeNotificationShape } from "@/contracts/normalizers";
import { isArrayPayload, resolveApiOrMock } from "@/api/apiRepository";
import { resolveUserByHandle, hydrateUserEntry } from "../../user/repositories/selectors";
import { resolveOccurredAt } from "@/contracts/dateResolution";
import { filterPublicPosts, isPublicPost } from "@/features/posts/model/postVisibility";

/**
 * Finds a news item by id in a provided collection.
 *
 * @param {Array<Object>} news - News collection to search.
 * @param {string|number} newsId - News id to resolve.
 * @returns {Object|null} Matching news item, or null when unresolved.
 */
function findNews(news, newsId) {
  if (!newsId) {
    return null;
  }

  return news.find((news) => String(news.id) === String(newsId)) ?? null;
}

/**
 * Finds a top-level comment inside a news item.
 *
 * @param {Object|null} news - News item that may contain comments.
 * @param {string|number} commentId - Comment id to resolve.
 * @returns {Object|null} Matching comment, or null when unresolved.
 */
function findComment(news, commentId) {
  if (!news || !commentId) {
    return null;
  }

  return (news.comments ?? []).find((comment) => comment.id === commentId) ?? null;
}

/**
 * Finds a direct reply inside a comment.
 *
 * @param {Object|null} comment - Comment that may contain replies.
 * @param {string|number} replyId - Reply id to resolve.
 * @returns {Object|null} Matching reply, or null when unresolved.
 */
function findReply(comment, replyId) {
  if (!comment || !replyId) {
    return null;
  }

  return (comment.replies ?? []).find((reply) => reply.id === replyId) ?? null;
}

/**
 * Resolves one notification template into a concrete notification payload.
 *
 * The payload text remains generic and event-driven; content text is pulled from
 * the referenced existing news/comment/reply instead of being invented here.
 *
 * @param {Object} template - Notification template from mock data.
 * @param {Array<Object>} news - News pool used to resolve targets.
 * @returns {Object} Notification payload before user hydration and validation.
 */
function resolveNotificationPayload(template, news) {
  const canonicalPost = getCanonicalPostById(template.source?.postId);
  const sourceNews = canonicalPost
    ? isPublicPost(canonicalPost)
      ? adaptCanonicalPostToMockNews(canonicalPost)
      : null
    : findNews(news, template.source?.newsId);

  if (template.source?.kind === "reply") {
    const sourceComment =
      getCanonicalCommentById(template.source.commentId) ??
      findComment(sourceNews, template.source.commentId);
    const sourceReply =
      getCanonicalCommentById(template.source.replyId) ??
      findReply(sourceComment, template.source.replyId);

    return {
      id: template.id,
      type: template.type,
      handle: sourceReply?.handle,
      occurredAt: resolveOccurredAt(template),
      eventText: template.eventText,
      contentText: sourceReply?.text,
      targetNewsId: sourceNews?.id,
      targetCommentId: sourceComment?.id,
    };
  }

  if (template.type === "forums") {
    const actor = canonicalUsersById.get(template.actorId);

    return {
      id: template.id,
      type: template.type,
      handle: actor?.handle,
      occurredAt: resolveOccurredAt(template),
      eventText: template.eventText,
      contentText: sourceNews?.text,
      targetNewsId: null,
    };
  }

  return {
    id: template.id,
    type: template.type,
    handle: sourceNews?.handle,
    occurredAt: resolveOccurredAt(template),
    eventText: template.eventText,
    contentText: sourceNews?.text,
    targetNewsId: sourceNews?.id,
  };
}

/**
 * Hydrates notification identity fields and normalizes the final shape.
 *
 * @param {Object} notification - Resolved notification payload.
 * @returns {Object} Notification following the shared notification contract.
 */
function hydrateNotification(notification) {
  return normalizeNotificationShape({
    ...notification,
    ...hydrateUserEntry(notification),
  });
}

/**
 * Checks whether a resolved notification points to existing navigable content.
 *
 * @param {Object} notification - Hydrated or raw notification payload.
 * @returns {boolean} True when the notification has enough data to be rendered.
 */
function isNotificationValid(notification) {
  if (!notification?.handle || !notification?.contentText) {
    return false;
  }

  if (notification.type === "replies") {
    return Boolean(notification.targetNewsId && notification.targetCommentId);
  }

  if (notification.type === "forums") {
    return true;
  }

  return Boolean(notification.targetNewsId);
}

/**
 * Retrieves the news pool used by notification templates.
 *
 * @returns {Array<Object>} Mock news built with the notification seed date.
 */
export function getNotificationNews() {
  return getNewsPool(NOTIFICATION_NEWS_SEED_DATE);
}

/**
 * Retrieves notification-linked news from the backend or mock repository.
 *
 * @returns {Promise<Array<Object>>} Notification news pool.
 */
export function listNotificationNews() {
  return resolveApiOrMock({
    path: "/notifications/news",
    mockResolver: getNotificationNews,
    validate: isArrayPayload,
    domain: "notifications",
  }).then(filterPublicPosts);
}

/**
 * Retrieves hydrated notification items for the Notifications interface.
 *
 * @returns {Array<Object>} Valid notifications with user-backed identity fields.
 */
export function getNotificationItems() {
  const news = getNotificationNews();

  return NOTIFICATION_TEMPLATES.map((template) => resolveNotificationPayload(template, news))
    .filter(isNotificationValid)
    .map(hydrateNotification);
}

/**
 * Retrieves notifications from the backend or mock repository.
 *
 * @returns {Promise<Array<Object>>} Hydrated notification records.
 */
export function listNotificationItems() {
  return resolveApiOrMock({
    path: "/notifications",
    mockResolver: getNotificationItems,
    validate: isArrayPayload,
    domain: "notifications",
  });
}

/**
 * Retrieves featured source users shown in the Notifications aside.
 *
 * @returns {Array<Object>} Hydrated source user entries.
 */
export function getNotificationSources() {
  return hydrateUserCollection(
    NOTIFICATION_SOURCE_HANDLES
      .map((handle) => resolveUserByHandle(handle, { allowFallback: true }))
      .filter(Boolean)
      .map((user) => ({
        id: user.id,
        displayName: user.displayName,
        handle: user.handle,
        initials: user.initials,
        avatarUrl: user.avatarUrl ?? null,
        bio: user.bio,
      })),
    hydrateUserEntry
  );
}

/**
 * Retrieves notification source users from the backend or mock repository.
 *
 * @returns {Promise<Array<Object>>} Hydrated notification source entries.
 */
export function listNotificationSources() {
  return resolveApiOrMock({
    path: "/notifications/sources",
    mockResolver: getNotificationSources,
    validate: isArrayPayload,
    domain: "notifications",
  });
}

/**
 * Finds a hydrated notification by id.
 *
 * @param {string} id - Notification id to resolve.
 * @returns {Object|null} Matching notification, or null when not found.
 */
export function findNotificationById(id) {
  if (!id) return null;
  return getNotificationItems().find((item) => item.id === id) ?? null;
}

/**
 * Static hydrated notification snapshot for consumers that do not need fresh mapping.
 * @type {Array<Object>}
 */
export const NOTIFICATION_ITEMS = getNotificationItems();

/**
 * Static notification news snapshot.
 * @type {Array<Object>}
 */
export const NOTIFICATION_NEWS = getNotificationNews();

/**
 * Static hydrated notification source snapshot.
 * @type {Array<Object>}
 */
export const NOTIFICATION_SOURCES = getNotificationSources();
