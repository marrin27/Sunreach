import http, { isMockApiMode } from "@/api/httpClient";
import { normalizePaginatedResponse } from "@/api/pagination";
import { adaptPostEnvelopeItemToNews } from "@/features/posts/repositories/postEnvelopeAdapter";
import { hydrateNews } from "@/features/posts/entities/news/hydration";
import { isPublicPost } from "@/features/posts/model/postVisibility";
import { getForumsForTab } from "./forums.selectors";

const FORUMS_DOMAIN = "forums";
const FORUM_POSTS_PAGE_LIMIT = 20;
const FORUM_WRITES_DOMAIN = "forum-writes";

/**
 * Maps a backend forum summary to the Forums UI entity.
 *
 * The backend exposes identity and banner data only: members and rules have no
 * endpoint in v0, so they stay empty instead of being invented.
 *
 * @param {Object} forum - Forum summary returned by `GET /forums`.
 * @returns {Object} Forum UI entity.
 */
export function mapForumSummary(forum = {}) {
  const id = String(forum._id ?? forum.id ?? "");

  return {
    id,
    _id: id,
    routeId: String(forum.routeSlug ?? id),
    title: forum.title ?? "",
    description: forum.description ?? "",
    bannerUrl: forum.bannerUrl ?? null,
    bannerAlt: forum.bannerAlt ?? "",
    members: [],
    rules: [],
  };
}

/**
 * Reports whether forum writes (create, edit, join, roles, moderation) can run.
 *
 * The backend has no forum write endpoints yet, so writes only run in mock
 * mode; real mode must not present in-memory changes as saved.
 *
 * @returns {boolean} Whether forum write actions are available.
 */
export function canWriteForums() {
  return isMockApiMode(FORUM_WRITES_DOMAIN) || isMockApiMode(FORUMS_DOMAIN);
}

/**
 * Lists the forums joined by the authenticated user.
 *
 * @returns {Promise<Array<Object>>} Forum entities.
 */
export async function listJoinedForums() {
  if (isMockApiMode(FORUMS_DOMAIN)) {
    return getForumsForTab("for-you");
  }

  const payload = await http.get("/forums");
  const items = Array.isArray(payload?.items) ? payload.items : [];

  return items.map(mapForumSummary).filter((forum) => forum.id);
}

/**
 * Lists the forum posts shown on the Forums home tab.
 *
 * Uses the shared post endpoint with `source=forums`, so the feed is the
 * backend's own forum-scoped selection instead of a mock projection.
 *
 * @param {Object} [options] - Pagination options.
 * @param {string} [options.cursor] - Cursor returned by the previous page.
 * @param {number} [options.limit] - Page size.
 * @returns {Promise<{items: Array<Object>, nextCursor: string|null, hasMore: boolean}>} Forum news page.
 */
export async function listForumHomePosts({ cursor, limit = 20 } = {}) {
  if (isMockApiMode(FORUMS_DOMAIN)) {
    return { items: [], nextCursor: null, hasMore: false };
  }

  const params = new URLSearchParams({
    source: "forums",
    limit: String(limit),
  });
  params.append("types", "news");

  const safeCursor = String(cursor ?? "").trim();
  if (safeCursor) {
    params.set("cursor", safeCursor);
  }

  const payload = await http.get(`/posts?${params.toString()}`);

  const page = normalizePaginatedResponse(payload, (item) =>
    hydrateNews(adaptPostEnvelopeItemToNews(item))
  );

  return {
    ...page,
    items: page.items.filter(isPublicPost),
  };
}

/**
 * Lists one page of posts published in a forum container.
 *
 * @param {string} forumId - Forum backend id.
 * @param {Object} [options] - Pagination and type options.
 * @param {string} [options.cursor] - Cursor returned by the previous page.
 * @param {number} [options.limit] - Page size.
 * @param {Array<"news"|"opinion">} [options.types=["news"]] - Post types.
 * @returns {Promise<{items: Array<Object>, nextCursor: string|null, hasMore: boolean}>} Forum posts page.
 */
export async function listForumPosts(
  forumId,
  { cursor, limit = FORUM_POSTS_PAGE_LIMIT, types = ["news"] } = {}
) {
  const safeForumId = String(forumId ?? "").trim();

  if (isMockApiMode(FORUMS_DOMAIN) || !safeForumId) {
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
    `/forums/${encodeURIComponent(safeForumId)}/posts?${params.toString()}`
  );

  const page = normalizePaginatedResponse(payload, (item) =>
    hydrateNews(adaptPostEnvelopeItemToNews(item))
  );

  return {
    ...page,
    items: page.items.filter(isPublicPost),
  };
}