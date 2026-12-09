import http from "@/api/httpClient";
import { normalizePaginatedResponse } from "@/api/pagination";
import { filterPublicPosts } from "@/features/posts/model/postVisibility";
import { hydrateNews } from "@/features/posts/entities/news/hydration";
import { adaptPostEnvelopeItemToNews } from "@/features/posts/repositories/postEnvelopeAdapter";
import { PAGE_LIMITS } from "@/config/pagination.config";

const HISTORY_PAGE_LIMIT = PAGE_LIMITS.history;

/**
 * Retrieves one page of history news from the backend.
 *
 * It calls `GET /history` with an opaque keyset cursor, newest view first.
 * Entries whose post is no longer visible come back with `post: null` and are
 * left out.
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
 * Retrieves history news from the backend.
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
 * Callers should not wait for it or fail when it fails, because history is a
 * side effect of opening a post.
 *
 * @param {string|number} postId - Post `_id` (the envelope `entityId`).
 * @returns {Promise<void>}
 */
export async function recordHistoryView(postId) {
  if (!postId) {
    return;
  }

  await http.post("/history", { postId: String(postId) });
}

/**
 * Retrieves history people.
 *
 * The backend history only records viewed posts, so there are no viewed people
 * and this resolves to an empty list.
 *
 * @returns {Promise<Array<Object>>} Recently viewed user entries.
 */
export async function listHistoryPeople() {
  return [];
}

/**
 * Retrieves history sources.
 *
 * The backend history only records viewed posts, so there are no viewed sources
 * and this resolves to an empty list.
 *
 * @returns {Promise<Array<Object>>} Recently viewed source entries.
 */
export function listHistorySources() {
  return Promise.resolve([]);
}

/**
 * Removes one entry from the authenticated user's history.
 *
 * The endpoint is idempotent and answers `204 No Content`, so no payload is
 * expected.
 *
 * @param {string} postId - Post id whose history entry must be removed.
 * @returns {Promise<void>}
 */
export async function deleteHistoryEntry(postId) {
  const safePostId = String(postId ?? "").trim();
  if (!safePostId) {
    return;
  }

  await http.delete(`/history/${encodeURIComponent(safePostId)}`);
}

/**
 * Clears the whole history of the authenticated user.
 *
 * Answers `204 No Content`.
 *
 * @returns {Promise<void>}
 */
export async function clearHistory() {
  await http.delete("/history");
}
