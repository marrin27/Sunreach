import http from "@/api/httpClient";
import { normalizePaginatedResponse } from "@/api/pagination";
import { adaptPostEnvelopeItemToNews, hydrateNews, isPublicPost } from "@/features/posts";
import { rememberForums } from "./forums.cache";
import { PAGE_LIMITS } from "@/config/pagination.config";

const FORUM_POSTS_PAGE_LIMIT = PAGE_LIMITS.forumPosts;
const FORUM_LIST_LIMIT = PAGE_LIMITS.forumList;

/**
 * Maps a backend user summary to the profile shape the forum UI renders.
 *
 * @param {Object} user - Forum creator or member summary.
 * @returns {Object} Profile with id, handle, display name and avatar.
 */
function mapForumUser(user = {}) {
  return {
    id: String(user.id ?? ""),
    handle: user.handle ?? "",
    displayName: user.displayName ?? user.handle ?? "",
    avatarUrl: user.avatarUrl ?? null,
  };
}

/**
 * Maps a backend forum member to the member entity used by the forum UI.
 *
 * @param {Object} member - Member returned inside a forum response.
 * @returns {Object} Member with role, join date and nested profile.
 */
function mapForumMember(member = {}) {
  const profile = mapForumUser(member);

  return {
    handle: profile.handle,
    role: member.role ?? "member",
    memberSince: member.memberSince ?? null,
    profile,
  };
}

/**
 * Maps a backend forum summary to the Forums UI entity.
 *
 * The backend exposes identity, description, member count and the caller's
 * membership flag: member lists and rules have no endpoint yet, so they stay
 * empty instead of being invented.
 *
 * @param {Object} forum - Forum returned by the forum endpoints.
 * @returns {Object} Forum UI entity.
 */
export function mapForumSummary(forum = {}) {
  const id = String(forum._id ?? forum.id ?? "");
  const members = (Array.isArray(forum.members) ? forum.members : []).map(mapForumMember);

  return {
    id,
    _id: id,
    routeId: String(forum.routeSlug ?? id),
    title: forum.title ?? "",
    description: forum.description ?? "",
    bannerUrl: forum.bannerUrl ?? null,
    bannerAlt: forum.bannerAlt ?? "",
    memberCount: Number(forum.memberCount ?? 0),
    isMember: Boolean(forum.isMember),
    myRole: forum.myRole ?? null,
    createdAt: forum.createdAt ?? null,
    createdBy: forum.createdBy ? mapForumUser(forum.createdBy) : null,
    discussionCount: Number(forum.discussionCount ?? 0),
    tabs: Array.isArray(forum.tabs) ? forum.tabs : [],
    rules: Array.isArray(forum.rules) ? forum.rules : [],
    bannedHandles: Array.isArray(forum.bannedHandles) ? forum.bannedHandles : [],
    members,
  };
}

/**
 * Reports whether forum writes (create, edit, join, roles, moderation) can run.
 *
 * The backend has no forum write endpoints yet, so this is false. Flip it (or
 * derive it from backend capabilities) when those endpoints exist.
 *
 * @returns {boolean} Whether forum write actions are available.
 */
export function canWriteForums() {
  return false;
}

/**
 * Maps and caches a backend forum list response.
 *
 * @param {Object} payload - Response of a forum list endpoint.
 * @returns {Array<Object>} Forum entities.
 */
function readForumList(payload) {
  const items = Array.isArray(payload?.items) ? payload.items : [];

  return rememberForums(items.map(mapForumSummary).filter((forum) => forum.id));
}

/**
 * Lists the forums joined by the authenticated user (`GET /forums`).
 *
 * @returns {Promise<Array<Object>>} Forum entities.
 */
export async function listJoinedForums() {
  return readForumList(await http.get("/forums"));
}

/**
 * Lists forums the user has not joined yet (`GET /forums/discover`).
 *
 * @param {Object} [options] - Query options.
 * @param {number} [options.limit] - Maximum number of forums.
 * @returns {Promise<Array<Object>>} Forum entities.
 */
export async function listDiscoverForums({ limit = FORUM_LIST_LIMIT } = {}) {
  return readForumList(await http.get(`/forums/discover?limit=${encodeURIComponent(limit)}`));
}

/**
 * Searches every forum by title, slug or description (`GET /search/forums`).
 *
 * @param {string} query - Search text.
 * @param {Object} [options] - Query options.
 * @param {number} [options.limit] - Maximum number of forums.
 * @returns {Promise<Array<Object>>} Forum entities.
 */
export async function searchForums(query, { limit = FORUM_LIST_LIMIT } = {}) {
  const text = String(query ?? "").trim();
  if (!text) {
    return [];
  }

  const params = new URLSearchParams({ q: text, limit: String(limit) });
  return readForumList(await http.get(`/search/forums?${params.toString()}`));
}

/**
 * Loads one forum by backend id or route slug (`GET /forums/{idOrSlug}`).
 *
 * @param {string} forumIdOrSlug - Backend id or route slug.
 * @returns {Promise<Object|null>} Forum entity, or null when it does not exist.
 */
export async function fetchForumById(forumIdOrSlug) {
  const safeId = String(forumIdOrSlug ?? "").trim();
  if (!safeId) {
    return null;
  }

  try {
    const payload = await http.get(`/forums/${encodeURIComponent(safeId)}`);
    const [forum] = rememberForums([mapForumSummary(payload)]);
    return forum?.id ? forum : null;
  } catch (error) {
    if (error?.status === 404) {
      return null;
    }
    throw error;
  }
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

  if (!safeForumId) {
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