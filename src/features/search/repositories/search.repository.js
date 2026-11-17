/**
 * Domain access layer for Search data.
 *
 * Search result mock entries are hydrated through canonical users so people
 * and news results do not duplicate identity fields outside `users/core.js`.
 */
import {
  SEARCH_PEOPLE_RESULTS_DATASET,
  SEARCH_NEWS_RESULTS_DATASET,
} from "./search.mock";
import { resolveUserByHandle } from "../../user/repositories/selectors";
import http, { isMockApiMode } from "@/api/httpClient";
import { filterPublicPosts } from "@/features/posts/model/postVisibility";
import { hydrateNews } from "@/features/posts/entities/news/hydration";
import { adaptPostEnvelopeItemToNews } from "@/features/posts/repositories/postEnvelopeAdapter";

const SEARCH_DOMAIN = "search";
const SEARCH_RESULTS_LIMIT = 20;
const SUGGESTION_USERS_LIMIT = 4;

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
 * Hydrates one people-search result from the canonical user repository.
 *
 * @param {Object} entry - Raw people result entry.
 * @returns {Object} Search person result with user-backed identity fields.
 */
function hydrateSearchPerson(entry) {
  const user = resolveUserByHandle(entry.handle, { allowFallback: true, fallbackUser: entry }) ?? entry;

  return {
    id: user.id ?? entry.handle,
    name: user.displayName,
    displayName: user.displayName,
    handle: user.handle,
    initials: user.initials,
    avatarUrl: user.avatarUrl ?? null,
    role: entry.role,
    bio: entry.bio ?? user.bio ?? "",
  };
}

/**
 * Hydrates one news-search result from the canonical user repository.
 *
 * @param {Object} news - Raw news result entry.
 * @returns {Object} Search news result with user-backed author fields.
 */
function hydrateSearchNews(news) {
    const user = resolveUserByHandle(news.handle, { allowFallback: true, fallbackUser: news }) ?? news;

  return {
    ...news,
    displayName: user.displayName ?? news.displayName,
    handle: user.handle ?? news.handle,
    initials: user.initials ?? news.initials,
    avatarUrl: user.avatarUrl ?? news.avatarUrl ?? null,
  };
}

/**
 * Retrieves hydrated people results for Search.
 *
 * @returns {Array<Object>} People search results.
 */
export function getSearchPeopleResults() {
  return SEARCH_PEOPLE_RESULTS_DATASET.map(hydrateSearchPerson);
}

/**
 * Retrieves people search results from the backend or mock repository.
 *
 * In real mode it calls `GET /search/people?q=`; an empty query returns no
 * results without calling the backend, which requires a non-empty `q`.
 *
 * @param {Object} [options]
 * @param {string} [options.query] - Submitted search text.
 * @returns {Promise<Array<Object>>} People search results.
 */
export async function listSearchPeopleResults({ query } = {}) {
  if (isMockApiMode(SEARCH_DOMAIN)) {
    return getSearchPeopleResults();
  }

  const text = normalizeSearchText(query);
  if (!text) {
    return [];
  }

  const params = new URLSearchParams({ q: text, limit: String(SEARCH_RESULTS_LIMIT) });
  const payload = await http.get(`/search/people?${params}`);
  if (!Array.isArray(payload?.items)) {
    throw new Error("Invalid people search response");
  }

  return payload.items.map(adaptFeaturedSourceToSearchPerson);
}

/**
 * Retrieves compact user suggestions for search autocomplete surfaces.
 *
 * @returns {Array<Object>} First four hydrated people results.
 */
export function getSearchSuggestionUsers() {
  return getSearchPeopleResults().slice(0, 4);
}

/**
 * Retrieves user suggestions for search autocomplete from the backend or mock repository.
 *
 * In real mode it calls `GET /users/discover`.
 *
 * @returns {Promise<Array<Object>>} Up to four suggested people.
 */
export async function listSearchSuggestionUsers() {
  if (isMockApiMode(SEARCH_DOMAIN)) {
    return getSearchSuggestionUsers();
  }

  const params = new URLSearchParams({ limit: String(SUGGESTION_USERS_LIMIT) });
  const payload = await http.get(`/users/discover?${params}`);
  if (!Array.isArray(payload?.items)) {
    throw new Error("Invalid user suggestions response");
  }

  return payload.items.map(adaptFeaturedSourceToSearchPerson);
}

/**
 * Retrieves hydrated news results for Search.
 *
 * @returns {Array<Object>} News search results.
 */
export function getSearchNewsResults() {
  return filterPublicPosts(SEARCH_NEWS_RESULTS_DATASET).map(hydrateSearchNews);
}

/**
 * Retrieves news search results from the backend or mock repository.
 *
 * In real mode it calls `GET /search/news?q=` and adapts each post envelope
 * item like the Home feed does; author identity comes from the payload. An
 * empty query returns no results without calling the backend.
 *
 * @param {Object} [options]
 * @param {string} [options.query] - Submitted search text.
 * @returns {Promise<Array<Object>>} News search results.
 */
export async function listSearchNewsResults({ query } = {}) {
  if (isMockApiMode(SEARCH_DOMAIN)) {
    return filterPublicPosts(getSearchNewsResults());
  }

  const text = normalizeSearchText(query);
  if (!text) {
    return [];
  }

  const params = new URLSearchParams({ q: text, limit: String(SEARCH_RESULTS_LIMIT) });
  const payload = await http.get(`/search/news?${params}`);
  if (!Array.isArray(payload?.items)) {
    throw new Error("Invalid news search response");
  }

  return filterPublicPosts(
    payload.items.map((item) => hydrateNews(adaptPostEnvelopeItemToNews(item)))
  );
}

/**
 * Static hydrated people search snapshot.
 * @type {Array<Object>}
 */
export const SEARCH_PEOPLE_RESULTS = getSearchPeopleResults();

/**
 * Static hydrated news search snapshot.
 * @type {Array<Object>}
 */
export const SEARCH_NEWS_RESULTS = getSearchNewsResults();

/**
 * Static search suggestion user snapshot.
 * @type {Array<Object>}
 */
export const SEARCH_SUGGESTION_USERS = getSearchSuggestionUsers();
