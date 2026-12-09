/**
 * Domain access layer for Notifications data.
 *
 * Notifications, their news targets and the aside sources come from the
 * backend; identity comes from the response payload.
 */
import { isObjectPayload, isArrayPayload } from "@/api/apiRepository";
import { normalizeNotificationShape } from "@/contracts/normalizers";
import http from "@/api/httpClient";
import { normalizePaginatedResponse, normalizeCursor } from "@/api/pagination";
import { filterPublicPosts } from "@/features/posts/model/postVisibility";
import { hydrateNews } from "@/features/posts/entities/news/hydration";
import { adaptPostEnvelopeItemToNews } from "@/features/posts/repositories/postEnvelopeAdapter";
import { PAGE_LIMITS } from "@/config/pagination.config";

const NOTIFICATIONS_PAGE_LIMIT = PAGE_LIMITS.notifications;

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
    ...(isReply
      ? { targetCommentId: source.commentId ?? null, targetReplyId: source.replyId ?? null }
      : {}),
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
 * Retrieves notification-linked news from the backend.
 *
 * The news are the posts of the notifications returned by
 * `GET /notifications`.
 *
 * @returns {Promise<Array<Object>>} Notification news pool.
 */
export async function listNotificationNews() {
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
 * Retrieves notification source users from the backend.
 *
 * They are the backend featured sources.
 *
 * @returns {Promise<Array<Object>>} Notification source entries.
 */
export async function listNotificationSources() {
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
