import http from "@/api/httpClient";
import { adaptPostEnvelopeItemToNews } from "@/features/posts/repositories/postEnvelopeAdapter";
import { buildPostListPath } from "@/features/posts/repositories/postPaginationApi";
import { isPublicPost } from "@/features/posts/model/postVisibility";
import { HOME_LIMITS } from "./home.limits";
import { buildPostCreateRequest, createNews, createOpinion } from "@/features/posts/repositories/postCreateApi";

const HOME_POST_SOURCE = "users";
const HOME_POST_TYPES = ["news"];

export { buildPostCreateRequest, createNews, createOpinion };

/**
 * Adapts a backend post envelope item to the current Home news contract.
 *
 * Backend owns entity data and author identity. Frontend only maps transport
 * fields (`entityId`, `_id`) into the UI shape expected by existing post cards.
 *
 * @param {Object} item Post item returned by `GET /api/v1/posts`.
 * @returns {Object} Normalized news entity.
 */
export function adaptPostItemToNews(item = {}) {
  return adaptPostEnvelopeItemToNews(item);
}

/**
 * Fetches backend health/status for Home.
 *
 * @returns {Promise<Object|null>} Status payload returned by the configured API.
 */
export async function fetchStatus() {
  return http.get("/status");
}

/**
 * Lists Home news.
 *
 * Calls the backend post endpoint and surfaces backend/contract failures to the
 * Home loading state.
 *
 * @returns {Promise<Array<Object>>} News entities for the Home post.
 */
export async function listNews(options = {}) {
  const page = await listNewsPage(options);
  return page.items;
}

/**
 * Loads one page of Home posts together with its pagination cursor.
 *
 * @param {Object} [options={}] Query overrides (`source`, `types`, `limit`, `cursor`).
 * @returns {Promise<{items: Array<Object>, nextCursor: string|null, hasMore: boolean}>}
 * Adapted public posts and the cursor of the next page.
 */
export async function listNewsPage(options = {}) {
  const data = await http.get(
    buildPostListPath({
      source: HOME_POST_SOURCE,
      types: HOME_POST_TYPES,
      limit: HOME_LIMITS.newsPostMaxNews,
      ...options,
    })
  );
  if (!Array.isArray(data?.items)) {
    throw new Error("Invalid posts response");
  }

  const nextCursor = typeof data.nextCursor === "string" && data.nextCursor ? data.nextCursor : null;

  return {
    items: data.items.filter(isPublicPost).map(adaptPostItemToNews),
    nextCursor,
    hasMore: Boolean(data.hasMore && nextCursor),
  };
}
