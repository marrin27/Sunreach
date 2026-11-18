import {
   HISTORY_PEOPLE_DATASET,
   HISTORY_NEWS_DATASET,
   HISTORY_SOURCES_DATASET,
} from "./history.mock";
import { hydrateUserEntry } from "../../user/repositories/selectors";
import http, { isMockApiMode } from "@/api/httpClient";
import { normalizePaginatedResponse } from "@/api/pagination";
import { filterPublicPosts } from "@/features/posts/model/postVisibility";
import { hydrateNews } from "@/features/posts/entities/news/hydration";
import { adaptPostEnvelopeItemToNews } from "@/features/posts/repositories/postEnvelopeAdapter";

const HISTORY_DOMAIN = "history";
const HISTORY_PAGE_LIMIT = 50;

/**
 * Hydrates a user-backed history entry.
 *
 * History people and source entries store user-like fields in mock data, but
 * views should consume the canonical user shape when the handle exists.
 *
 * @param {Object} entry - Raw history entry with user identity fields.
 * @returns {Object} Entry merged with canonical user data.
 */
function hydrateThreadEntry(entry) {
  return {
    ...entry,
    ...hydrateUserEntry(entry),
  };
}

/**
 * Hydrates a history comment and its direct replies.
 *
 * Comments follow the shared comment contract while still allowing user
 * hydration so avatars and display names stay consistent with `users/core.js`.
 *
 * @param {Object} comment - Raw comment from the history dataset.
 * @returns {Object} Hydrated comment with hydrated replies.
 */
function hydrateHistoryComment(comment) {
  return {
    ...comment,
    ...hydrateUserEntry(comment),
    replies: Array.isArray(comment.replies) ? comment.replies.map(hydrateThreadEntry) : [],
  };
}

/**
 * Hydrates a history news item into the global post shape.
 *
 * @param {Object} news - Raw history news item.
 * @returns {Object} News item with canonical user data and hydrated comments.
 */
function hydrateHistoryNews(news) {
  return {
    ...news,
    ...hydrateUserEntry(news),
    comments: Array.isArray(news.comments) ? news.comments.map(hydrateHistoryComment) : [],
  };
}

/**
 * Retrieves hydrated news shown in the History interface.
 *
 * @returns {Array<Object>} History news items following the global news contract.
 */
export function getHistoryNews() {
  return filterPublicPosts(HISTORY_NEWS_DATASET).map(hydrateHistoryNews);
}

/**
 * Retrieves one page of history news from the backend.
 *
 * In real mode it calls `GET /history` with an opaque keyset cursor, newest
 * view first. Entries whose post is no longer visible come back with
 * `post: null` and are left out.
 *
 * @param {Object} [options] - Pagination options.
 * @param {string} [options.cursor] - Cursor returned by the previous page.
 * @param {number} [options.limit=HISTORY_PAGE_LIMIT] - Page size.
 * @returns {Promise<{items: Array<Object>, nextCursor: string|null, hasMore: boolean}>} History page.
 */
export async function listHistoryNewsPage({
  cursor,
  limit = HISTORY_PAGE_LIMIT,
} = {}) {
  if (isMockApiMode(HISTORY_DOMAIN)) {
    return {
      items: filterPublicPosts(getHistoryNews()),
      nextCursor: null,
      hasMore: false,
    };
  }

  const params = new URLSearchParams({ limit: String(limit) });
  const safeCursor = String(cursor ?? "").trim();
  if (safeCursor) {
    params.set("cursor", safeCursor);
  }

  const payload = await http.get(`/history?${params.toString()}`);
  if (!Array.isArray(payload?.items)) {
    throw new Error("Invalid history response");
  }

  const page = normalizePaginatedResponse(payload);

  return {
    items: filterPublicPosts(
      page.items
        .filter((entry) => entry?.post)
        .map((entry) => hydrateNews(adaptPostEnvelopeItemToNews(entry.post)))
    ),
    nextCursor: page.nextCursor,
    hasMore: Boolean(page.hasMore && page.items.length > 0),
  };
}

/**
 * Retrieves history news from the backend or mock repository.
 *
 * @param {Object} [options] - Pagination options.
 * @param {string} [options.cursor] - Cursor returned by the previous page.
 * @param {number} [options.limit] - Page size.
 * @returns {Promise<Array<Object>>} History news entries.
 */
export async function listHistoryNews(options = {}) {
  const page = await listHistoryNewsPage(options);
  return page.items;
}

/**
 * Records that the authenticated user viewed a post.
 *
 * It does nothing in mock mode. Callers should not wait for it or fail when
 * it fails, because history is a side effect of opening a post.
 *
 * @param {string|number} postId - Post `_id` (the envelope `entityId`).
 * @returns {Promise<void>}
 */
export async function recordHistoryView(postId) {
  if (isMockApiMode(HISTORY_DOMAIN) || !postId) {
    return;
  }

  await http.post("/history", { postId: String(postId) });
}

/**
 * Retrieves hydrated user entries shown in History.
 *
 * @returns {Array<Object>} Recently viewed user entries.
 */
export function getHistoryPeople() {
  return HISTORY_PEOPLE_DATASET.map(hydrateThreadEntry);
}

/**
 * Retrieves history people from the backend or mock repository.
 *
 * The backend history only records viewed posts, so in real mode there are no
 * viewed people.
 *
 * @returns {Promise<Array<Object>>} Recently viewed user entries.
 */
export async function listHistoryPeople() {
  if (isMockApiMode(HISTORY_DOMAIN)) {
    return getHistoryPeople();
  }

  return [];
}

/**
 * Retrieves hydrated source entries shown in History.
 *
 * @returns {Array<Object>} Recently viewed source entries.
 */
export function getHistorySources() {
  return HISTORY_SOURCES_DATASET.map(hydrateThreadEntry);
}

/**
 * Retrieves history sources from the backend or mock repository.
 *
 * The backend history only records viewed posts, so in real mode there are no
 * viewed sources and this resolves to an empty list.
 *
 * @returns {Promise<Array<Object>>} Recently viewed source entries.
 */
export function listHistorySources() {
  if (isMockApiMode(HISTORY_DOMAIN)) {
    return Promise.resolve(getHistorySources());
  }

  return Promise.resolve([]);
}

/**
 * Removes one entry from the authenticated user's history.
 *
 * The endpoint is idempotent and answers `204 No Content`, so no payload is
 * expected. Does nothing in mock mode.
 *
 * @param {string} postId - Post id whose history entry must be removed.
 * @returns {Promise<void>}
 */
export async function deleteHistoryEntry(postId) {
  const safePostId = String(postId ?? "").trim();
  if (isMockApiMode(HISTORY_DOMAIN) || !safePostId) {
    return;
  }

  await http.delete(`/history/${encodeURIComponent(safePostId)}`);
}

/**
 * Clears the whole history of the authenticated user.
 *
 * Answers `204 No Content`; does nothing in mock mode.
 *
 * @returns {Promise<void>}
 */
export async function clearHistory() {
  if (isMockApiMode(HISTORY_DOMAIN)) {
    return;
  }

  await http.delete("/history");
}

/**
 * Static hydrated History news snapshot for consumers that do not need fresh mapping.
 * @type {Array<Object>}
 */
export const HISTORY_NEWS = getHistoryNews();

/**
 * Static hydrated History people snapshot for consumers that do not need fresh mapping.
 * @type {Array<Object>}
 */
export const HISTORY_PEOPLE = getHistoryPeople();

/**
 * Static hydrated History sources snapshot for consumers that do not need fresh mapping.
 * @type {Array<Object>}
 */
export const HISTORY_SOURCES = getHistorySources();
