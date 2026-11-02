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
import { isArrayPayload, resolveApiOrMock } from "@/api/apiRepository";
import { filterPublicPosts } from "@/features/posts/model/postVisibility";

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
 * The /search/people endpoint does not exist on the backend, so this
 * function always resolves from local mock data regardless of API mode.
 *
 * @returns {Promise<Array<Object>>} People search results.
 */
export function listSearchPeopleResults() {
  return Promise.resolve(getSearchPeopleResults());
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
 * @returns {Promise<Array<Object>>} First four people results.
 */
export function listSearchSuggestionUsers() {
  return listSearchPeopleResults().then((results) => results.slice(0, 4));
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
 * @returns {Promise<Array<Object>>} News search results.
 */
export function listSearchNewsResults() {
  return resolveApiOrMock({
    path: "/search/news",
    mockResolver: getSearchNewsResults,
    validate: isArrayPayload,
    domain: "search",
  }).then(filterPublicPosts);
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
