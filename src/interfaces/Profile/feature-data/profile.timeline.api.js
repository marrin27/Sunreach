import http from "@/api/httpClient";
import { normalizePaginatedResponse } from "@/api/pagination";
import { adaptPostEnvelopeItemToNews } from "@/features/posts/repositories/postEnvelopeAdapter";
import { isPublicPost } from "@/features/posts/model/postVisibility";
import { PAGE_LIMITS } from "@/config/pagination.config";

/**
 * Exported shared constant used by frontend consumers.
 * @type {*}
 */
export const PROFILE_TIMELINE_PAGE_LIMIT = PAGE_LIMITS.profileTimeline;

/**
 * Loads one page of the posts published in a user's profile container.
 *
 * `GET /users/{userId}/posts` is the only paginated per-user post feed, so the
 * profile timeline is completed with it instead of rendering mock fixtures.
 *
 * @param {string} userId - Backend user id or public handle.
 * @param {Object} [options] - Pagination and type options.
 * @param {string} [options.cursor] - Cursor returned by the previous page.
 * @param {number} [options.limit] - Page size.
 * @param {Array<"news"|"opinion">} [options.types=["news","opinion"]] - Post types.
 * @returns {Promise<{items: Array<Object>, nextCursor: string|null, hasMore: boolean}>} Timeline page.
 */
export async function fetchProfileTimelinePage(
  userId,
  { cursor, limit = PROFILE_TIMELINE_PAGE_LIMIT, types = ["news", "opinion"] } = {}
) {
  const safeUserId = String(userId ?? "").trim();

  if (!safeUserId) {
    return { items: [], nextCursor: null, hasMore: false };
  }

  const params = new URLSearchParams({ limit: String(limit) });
  const safeTypes = Array.isArray(types) ? types : [];
  safeTypes.forEach((type) => {
    if (type) {
      params.append("types", type);
    }
  });

  const safeCursor = String(cursor ?? "").trim();
  if (safeCursor) {
    params.set("cursor", safeCursor);
  }

  const payload = await http.get(
    `/users/${encodeURIComponent(safeUserId)}/posts?${params.toString()}`
  );

  const page = normalizePaginatedResponse(payload, adaptPostEnvelopeItemToNews);

  return {
    ...page,
    items: page.items.filter(isPublicPost),
  };
}
