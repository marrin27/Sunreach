export const DEFAULT_POST_PAGE_LIMIT = 20;
export const DEFAULT_COMMENT_PAGE_LIMIT = 10;
export const DEFAULT_REPLY_PAGE_LIMIT = 10;
export const DEFAULT_PREFETCH_ROOT_MARGIN = "720px 0px 720px 0px";

export function normalizeCursor(value) {
  const cursor = String(value ?? "").trim();
  return cursor || null;
}

export function normalizePageLimit(value, fallback = DEFAULT_POST_PAGE_LIMIT) {
  const limit = Number(value);
  if (!Number.isFinite(limit) || limit <= 0) {
    return fallback;
  }

  return Math.floor(limit);
}

export function normalizePaginatedResponse(data = {}, adaptItem = (item) => item) {
  const items = Array.isArray(data?.items) ? data.items : [];
  const nextCursor = normalizeCursor(data?.nextCursor ?? data?.cursor?.next);

  return {
    items: items.map(adaptItem),
    nextCursor,
    hasMore: Boolean(data?.hasMore ?? nextCursor),
  };
}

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
