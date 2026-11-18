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
import { isObjectPayload, isArrayPayload } from "@/api/apiRepository";
import { normalizeNotificationShape } from "@/contracts/normalizers";
import http, { isMockApiMode } from "@/api/httpClient";
import { normalizePaginatedResponse, normalizeCursor } from "@/api/pagination";
import { resolveUserByHandle, hydrateUserEntry } from "../../user/repositories/selectors";
import { resolveOccurredAt } from "@/contracts/dateResolution";
import { filterPublicPosts, isPublicPost } from "@/features/posts/model/postVisibility";
import { hydrateNews } from "@/features/posts/entities/news/hydration";
import { adaptPostEnvelopeItemToNews } from "@/features/posts/repositories/postEnvelopeAdapter";

const NOTIFICATIONS_DOMAIN = "notifications";
const NOTIFICATIONS_PAGE_LIMIT = 50;

let pendingNotificationRecords = null;

/**
 * Maps a backend notification to a notification record plus its news target.
 *
 * Identity comes from the payload: the reply author for replies, the actor for
 * forum notifications and the post author otherwise. The occurrence date falls
 * back to the reply date and then to the post publication date, because the
 * seeded notifications may not carry one.
 *
 * @param {Object} item - Notification returned by the backend.
 * @returns {{notification: Object, news: Object|null}} Notification and news.
 */
function adaptApiNotification(item = {}) {
  const source = item.source ?? {};
  const news = item.post ? hydrateNews(adaptPostEnvelopeItemToNews(item.post)) : null;
  const reply = item.reply ?? null;
  const isReply = source.kind === "reply";
  const isForums = item.type === "forums";
  const newsPerson = news
    ? { handle: news.handle, displayName: news.displayName, avatarUrl: news.avatarUrl }
    : null;
  const person = isReply
    ? reply?.author
    : isForums
      ? (item.actor ?? newsPerson)
      : (newsPerson ?? item.actor);

  const notification = normalizeNotificationShape({
    id: item._id ?? item.id,
    type: item.type,
    handle: person?.handle,
    displayName: person?.displayName ?? "",
    initials: person?.initials ?? "",
    avatarUrl: person?.avatarUrl ?? null,
    occurredAt: item.occurredAt ?? reply?.createdAt ?? news?.publishedAt ?? null,
    eventText: item.eventText,
    contentText: isReply ? reply?.text : news?.text,
    targetNewsId: isForums ? null : (news?.id ?? null),
    ...(isReply ? { targetCommentId: source.commentId ?? null } : {}),
  });

  return { notification, news };
}

/**
 * Loads the notifications of the user once for concurrent callers.
 *
 * Items and news are read from the same response, so requests made in the same
 * tick share one `GET /notifications`.
 *
 * @returns {Promise<Array<{notification: Object, news: Object|null}>>}
 */
function fetchNotificationRecords() {
  if (!pendingNotificationRecords) {
    pendingNotificationRecords = http
      .get(`/notifications?limit=${NOTIFICATIONS_PAGE_LIMIT}`)
      .then((payload) => {
        if (!Array.isArray(payload?.items)) {
          throw new Error("Invalid notifications response");
        }

        return payload.items.map(adaptApiNotification);
      })
      .finally(() => {
        pendingNotificationRecords = null;
      });
  }

  return pendingNotificationRecords;
}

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
 * In real mode the news are the posts of the notifications returned by
 * `GET /notifications`.
 *
 * @returns {Promise<Array<Object>>} Notification news pool.
 */
export async function listNotificationNews() {
  if (isMockApiMode(NOTIFICATIONS_DOMAIN)) {
    return filterPublicPosts(getNotificationNews());
  }

  const records = await fetchNotificationRecords();
  const newsById = new Map();

  records.forEach(({ news }) => {
    if (news) {
      newsById.set(String(news.id), news);
    }
  });

  return filterPublicPosts([...newsById.values()]);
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
 * Retrieves one page of notifications from the backend.
 *
 * In real mode this calls `GET /notifications` with an opaque keyset cursor and
 * keeps only the notifications that point to navigable content.
 *
 * @param {Object} [options] - Pagination options.
 * @param {string} [options.cursor] - Cursor returned by the previous page.
 * @param {number} [options.limit=NOTIFICATIONS_PAGE_LIMIT] - Page size.
 * @returns {Promise<{items: Array<Object>, nextCursor: string|null, hasMore: boolean}>} Notification page.
 */
export async function listNotificationItemsPage({
  cursor,
  limit = NOTIFICATIONS_PAGE_LIMIT,
} = {}) {
  if (isMockApiMode(NOTIFICATIONS_DOMAIN)) {
    return {
      items: getNotificationItems(),
      nextCursor: null,
      hasMore: false,
    };
  }

  const params = new URLSearchParams({ limit: String(limit) });
  const safeCursor = normalizeCursor(cursor);
  if (safeCursor) {
    params.set("cursor", safeCursor);
  }

  const payload = await http.get(`/notifications?${params.toString()}`);
  if (!isObjectPayload(payload) || !isArrayPayload(payload.items)) {
    throw new Error("Invalid notifications response");
  }

  const page = normalizePaginatedResponse(payload);
  const items = page.items
    .map(adaptApiNotification)
    .map(({ notification }) => notification)
    .filter(isNotificationValid);

  return {
    items,
    nextCursor: page.nextCursor,
    hasMore: Boolean(page.hasMore && items.length > 0),
  };
}

/**
 * Retrieves hydrated notification items for the Notifications interface.
 *
 * @param {Object} [options] - Pagination options.
 * @param {string} [options.cursor] - Cursor returned by the previous page.
 * @param {number} [options.limit] - Page size.
 * @returns {Promise<Array<Object>>} Hydrated notification records.
 */
export async function listNotificationItems(options = {}) {
  const page = await listNotificationItemsPage(options);
  return page.items;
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
 * In real mode they are the backend featured sources.
 *
 * @returns {Promise<Array<Object>>} Hydrated notification source entries.
 */
export async function listNotificationSources() {
  if (isMockApiMode(NOTIFICATIONS_DOMAIN)) {
    return getNotificationSources();
  }

  const payload = await http.get("/featured-sources");
  if (!Array.isArray(payload)) {
    throw new Error("Invalid notification sources response");
  }

  return payload.map((source) => ({
    id: String(source.id ?? ""),
    displayName: source.displayName ?? "",
    handle: String(source.handle ?? "").replace(/^@/, ""),
    initials: source.initials ?? "",
    avatarUrl: source.avatarUrl ?? null,
    bio: source.bio ?? "",
  }));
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
