import { PAGE_LIMITS } from "@/config/pagination.config";
/**
 * Shared pagination helpers for paginated API envelopes.
 *
 * Backend list endpoints answer `{ items, nextCursor, hasMore, limit }` with an
 * opaque keyset cursor, so these helpers stay domain agnostic and are reused by
 * posts, notifications and history.
 */

export const DEFAULT_PAGE_LIMIT = PAGE_LIMITS.default;

/**
 * Normalizes an opaque cursor value.
 *
 * @param {*} value - Raw cursor candidate.
 * @returns {string|null} Trimmed cursor or null.
 */
export function normalizeCursor(value) {
  const cursor = String(value ?? "").trim();
  return cursor || null;
}

/**
 * Normalizes a requested page limit.
 *
 * @param {*} value - Requested limit.
 * @param {number} [fallback=DEFAULT_PAGE_LIMIT] Fallback limit.
 * @returns {number} Positive integer limit.
 */
export function normalizePageLimit(value, fallback = DEFAULT_PAGE_LIMIT) {
  const limit = Number(value);
  if (!Number.isFinite(limit) || limit <= 0) {
    return fallback;
  }

  return Math.floor(limit);
}

/**
 * Normalizes a paginated response envelope.
 *
 * @param {Object} [data={}] - Raw response.
 * @param {Function} [adaptItem] - Optional item adapter.
 * @returns {{items: Array<Object>, nextCursor: string|null, hasMore: boolean}}
 */
export function normalizePaginatedResponse(data = {}, adaptItem = (item) => item) {
  const items = Array.isArray(data?.items) ? data.items : [];
  const nextCursor = normalizeCursor(data?.nextCursor ?? data?.cursor?.next);

  return {
    items: items.map(adaptItem),
    nextCursor,
    hasMore: Boolean(data?.hasMore ?? nextCursor),
  };
}

/**
 * Merges two pages of items, dropping duplicates by key.
 *
 * @param {Array<Object>} previousItems - Already loaded items.
 * @param {Array<Object>} nextItems - Newly loaded items.
 * @param {Function} [getKey] - Key resolver.
 * @returns {Array<Object>} Merged items.
 */
export function mergeUniquePageItems(previousItems = [], nextItems = [], getKey = (item) => item?.id) {
  const seen = new Set();
  const merged = [];

  [...previousItems, ...nextItems].forEach((item) => {
    const key = String(getKey(item) ?? "");
    if (!key || seen.has(key)) {
      return;
    }

    seen.add(key);
    merged.push(item);
  });

  return merged;
}

/**
 * Builds a query string with a cursor and limit when present.
 *
 * @param {Object} [options]
 * @param {string} [options.cursor] - Opaque cursor.
 * @param {number} [options.limit] - Page limit.
 * @returns {string} Query string without the leading `?`, or an empty string.
 */
export function buildPageQuery({ cursor, limit } = {}) {
  const params = new URLSearchParams();
  const safeCursor = normalizeCursor(cursor);

  if (limit) {
    params.set("limit", String(limit));
  }

  if (safeCursor) {
    params.set("cursor", safeCursor);
  }

  return params.toString();
}