/**
 * Domain access layer for Search data.
 *
 * People and news results come from the backend; author identity is taken from
 * the response payload.
 */
import http from "@/api/httpClient";
import { normalizeCursor } from "@/api/pagination";
import { filterPublicPosts, hydrateNews, adaptPostEnvelopeItemToNews } from "@/features/posts";
import { PAGE_LIMITS } from "@/config/pagination.config";

const SEARCH_RESULTS_LIMIT = PAGE_LIMITS.searchResults;
const SUGGESTION_USERS_LIMIT = PAGE_LIMITS.searchSuggestionUsers;

/**
 * Maps a backend compact profile (`FeaturedSource`) to a search person result.
 * The backend has no `role` field, so it stays empty.
 *
 * @param {Object} source - Compact profile returned by the backend.
 * @returns {Object} Search person result.
 */
function adaptFeaturedSourceToSearchPerson(source = {}) {
  return {
    id: String(source.id ?? source._id ?? source.handle ?? ""),
    name: source.displayName ?? "",
    displayName: source.displayName ?? "",
    handle: source.handle ?? "",
    initials: source.initials ?? "",
    avatarUrl: source.avatarUrl ?? null,
    role: "",
    bio: source.bio ?? "",
  };
}

/**
 * Normalizes a search query to the text sent to the backend.
 *
 * @param {*} query - Raw query value.
 * @returns {string} Trimmed query, or an empty string.
 */
function normalizeSearchText(query) {
  return typeof query === "string" ? query.trim() : "";
}

/**
 * Retrieves one page of people search results from the backend.
 *
 * It calls `GET /search/people?q=&cursor=`; an empty query returns an empty page
 * without calling the backend, which requires a non-empty `q`.
 *
 * @param {Object} [options]
 * @param {string} [options.query] - Submitted search text.
 * @param {string|null} [options.cursor] - Cursor returned by the previous page.
 * @returns {Promise<{items: Array<Object>, nextCursor: string|null, hasMore: boolean}>} People page.
 */
export async function listSearchPeoplePage({ query, cursor } = {}) {
  const text = normalizeSearchText(query);
  if (!text) {
    return { items: [], nextCursor: null, hasMore: false };
  }

  const params = new URLSearchParams({ q: text, limit: String(SEARCH_RESULTS_LIMIT) });
  const safeCursor = normalizeCursor(cursor);
  if (safeCursor) {
    params.set("cursor", safeCursor);
  }

  const payload = await http.get(`/search/people?${params}`);
  if (!Array.isArray(payload?.items)) {
    throw new Error("Invalid people search response");
  }

  const nextCursor = normalizeCursor(payload.nextCursor);
  return {
    items: payload.items.map(adaptFeaturedSourceToSearchPerson),
    nextCursor,
    hasMore: Boolean(payload.hasMore ?? nextCursor),
  };
}

/**
 * Retrieves the first page of people search results.
 *
 * @param {Object} [options]
 * @param {string} [options.query] - Submitted search text.
 * @returns {Promise<Array<Object>>} People search results.
 */
export async function listSearchPeopleResults({ query } = {}) {
  return (await listSearchPeoplePage({ query })).items;
}

/**
 * Retrieves user suggestions for search autocomplete from the backend.
 *
 * It calls `GET /users/discover`.
 *
 * @returns {Promise<Array<Object>>} Up to four suggested people.
 */
export async function listSearchSuggestionUsers() {
  const params = new URLSearchParams({ limit: String(SUGGESTION_USERS_LIMIT) });
  const payload = await http.get(`/users/discover?${params}`);
  if (!Array.isArray(payload?.items)) {
    throw new Error("Invalid user suggestions response");
  }

  return payload.items.map(adaptFeaturedSourceToSearchPerson);
}

/**
 * Retrieves one page of news search results from the backend.
 *
 * It calls `GET /search/news?q=&cursor=` and adapts each post envelope item like
 * the Home feed does; author identity comes from the payload. An empty query
 * returns an empty page without calling the backend.
 *
 * @param {Object} [options]
 * @param {string} [options.query] - Submitted search text.
 * @param {string|null} [options.cursor] - Cursor returned by the previous page.
 * @returns {Promise<{items: Array<Object>, nextCursor: string|null, hasMore: boolean}>} News page.
 */
export async function listSearchNewsPage({ query, cursor } = {}) {
  const text = normalizeSearchText(query);
  if (!text) {
    return { items: [], nextCursor: null, hasMore: false };
  }

  const params = new URLSearchParams({ q: text, limit: String(SEARCH_RESULTS_LIMIT) });
  const safeCursor = normalizeCursor(cursor);
  if (safeCursor) {
    params.set("cursor", safeCursor);
  }

  const payload = await http.get(`/search/news?${params}`);
  if (!Array.isArray(payload?.items)) {
    throw new Error("Invalid news search response");
  }

  const nextCursor = normalizeCursor(payload.nextCursor);
  return {
    items: filterPublicPosts(
      payload.items.map((item) => hydrateNews(adaptPostEnvelopeItemToNews(item)))
    ),
    nextCursor,
    hasMore: Boolean(payload.hasMore ?? nextCursor),
  };
}

/**
 * Retrieves the first page of news search results.
 *
 * @param {Object} [options]
 * @param {string} [options.query] - Submitted search text.
 * @returns {Promise<Array<Object>>} News search results.
 */
export async function listSearchNewsResults({ query } = {}) {
  return (await listSearchNewsPage({ query })).items;
}
