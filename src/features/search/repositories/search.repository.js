/**
 * Domain access layer for Search data.
 *
 * Search result mock entries are hydrated through canonical profiles so people
 * and news results do not duplicate identity fields outside `profiles.js`.
 */
import {
  SEARCH_PEOPLE_RESULTS_DATASET,
  SEARCH_NEWS_RESULTS_DATASET,
} from "../../../mockData/search";
import { getProfileByHandle } from "../../../repositories/profile/selectors";
import { isArrayPayload, resolveApiOrMock } from "../../../repositories/shared/apiRepository";

/**
 * Hydrates one people-search result from the canonical profile repository.
 *
 * @param {Object} entry - Raw people result entry.
 * @returns {Object} Search person result with profile-backed identity fields.
 */
function hydrateSearchPerson(entry) {
  const profile = getProfileByHandle(entry.handle, entry) ?? entry;

  return {
    id: profile.id ?? entry.handle,
    name: profile.displayName,
    displayName: profile.displayName,
    handle: profile.handle,
    initials: profile.initials,
    avatarUrl: profile.avatarUrl ?? null,
    avatarColor: profile.avatarColor,
    role: entry.role,
    bio: entry.bio ?? profile.bio ?? "",
  };
}

/**
 * Hydrates one news-search result from the canonical profile repository.
 *
 * @param {Object} news - Raw news result entry.
 * @returns {Object} Search news result with profile-backed author fields.
 */
function hydrateSearchNews(news) {
  const profile = getProfileByHandle(news.handle, news) ?? news;

  return {
    ...news,
    displayName: profile.displayName ?? news.displayName,
    handle: profile.handle ?? news.handle,
    initials: profile.initials ?? news.initials,
    avatarUrl: profile.avatarUrl ?? news.avatarUrl ?? null,
    avatarColor: profile.avatarColor ?? news.avatarColor,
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
 * @returns {Promise<Array<Object>>} People search results.
 */
export function listSearchPeopleResults() {
  return resolveApiOrMock({
    path: "/search/people",
    mockResolver: getSearchPeopleResults,
    validate: isArrayPayload,
    fallbackLabel: "people search",
  });
}

/**
 * Retrieves compact profile suggestions for search autocomplete surfaces.
 *
 * @returns {Array<Object>} First four hydrated people results.
 */
export function getSearchSuggestionProfiles() {
  return getSearchPeopleResults().slice(0, 4);
}

/**
 * Retrieves hydrated news results for Search.
 *
 * @returns {Array<Object>} News search results.
 */
export function getSearchNewsResults() {
  return SEARCH_NEWS_RESULTS_DATASET.map(hydrateSearchNews);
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
    fallbackLabel: "news search",
  });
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
 * Static search suggestion profile snapshot.
 * @type {Array<Object>}
 */
export const SEARCH_SUGGESTION_PROFILES = getSearchSuggestionProfiles();
