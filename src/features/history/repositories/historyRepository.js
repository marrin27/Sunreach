import {
  HISTORY_PEOPLE_DATASET,
  HISTORY_NEWS_DATASET,
  HISTORY_SOURCES_DATASET,
} from "../../../mockData/history";
import { hydrateProfileEntry } from "../../../repositories/profile/selectors";
import { isArrayPayload, resolveApiOrMock } from "../../../repositories/shared/apiRepository";

/**
 * Hydrates a profile-backed history entry.
 *
 * History people and source entries store profile-like fields in mock data, but
 * views should consume the canonical profile shape when the handle exists.
 *
 * @param {Object} entry - Raw history entry with profile identity fields.
 * @returns {Object} Entry merged with canonical profile data.
 */
function hydrateThreadEntry(entry) {
  return {
    ...entry,
    ...hydrateProfileEntry(entry),
  };
}

/**
 * Hydrates a history comment and its direct replies.
 *
 * Comments follow the shared comment contract while still allowing profile
 * hydration so avatars and display names stay consistent with `profiles.js`.
 *
 * @param {Object} comment - Raw comment from the history dataset.
 * @returns {Object} Hydrated comment with hydrated replies.
 */
function hydrateHistoryComment(comment) {
  return {
    ...comment,
    ...hydrateProfileEntry(comment),
    replies: Array.isArray(comment.replies) ? comment.replies.map(hydrateThreadEntry) : [],
  };
}

/**
 * Hydrates a history news item into the global feed shape.
 *
 * @param {Object} news - Raw history news item.
 * @returns {Object} News item with canonical profile data and hydrated comments.
 */
function hydrateHistoryNews(news) {
  return {
    ...news,
    ...hydrateProfileEntry(news),
    comments: Array.isArray(news.comments) ? news.comments.map(hydrateHistoryComment) : [],
  };
}

/**
 * Retrieves hydrated news shown in the History interface.
 *
 * @returns {Array<Object>} History news items following the global news contract.
 */
export function getHistoryNews() {
  return HISTORY_NEWS_DATASET.map(hydrateHistoryNews);
}

/**
 * Retrieves history news from the backend or mock repository.
 *
 * @returns {Promise<Array<Object>>} History news entries.
 */
export function listHistoryNews() {
  return resolveApiOrMock({
    path: "/history/news",
    mockResolver: getHistoryNews,
    validate: isArrayPayload,
    fallbackLabel: "history news",
  });
}

/**
 * Retrieves hydrated profile entries shown in History.
 *
 * @returns {Array<Object>} Recently viewed profile entries.
 */
export function getHistoryPeople() {
  return HISTORY_PEOPLE_DATASET.map(hydrateThreadEntry);
}

/**
 * Retrieves history people from the backend or mock repository.
 *
 * @returns {Promise<Array<Object>>} Recently viewed profile entries.
 */
export function listHistoryPeople() {
  return resolveApiOrMock({
    path: "/history/people",
    mockResolver: getHistoryPeople,
    validate: isArrayPayload,
    fallbackLabel: "history people",
  });
}

/**
 * Retrieves hydrated source entries shown in History.
 *
 * @returns {Array<Object>} Recently viewed source entries.
 */
export function getHistorySources() {
  return HISTORY_SOURCES_DATASET.map(hydrateThreadEntry);
}

/**
 * Retrieves history sources from the backend or mock repository.
 *
 * @returns {Promise<Array<Object>>} Recently viewed source entries.
 */
export function listHistorySources() {
  return resolveApiOrMock({
    path: "/history/sources",
    mockResolver: getHistorySources,
    validate: isArrayPayload,
    fallbackLabel: "history sources",
  });
}

/**
 * Static hydrated History news snapshot for consumers that do not need fresh mapping.
 * @type {Array<Object>}
 */
export const HISTORY_NEWS = getHistoryNews();

/**
 * Static hydrated History people snapshot for consumers that do not need fresh mapping.
 * @type {Array<Object>}
 */
export const HISTORY_PEOPLE = getHistoryPeople();

/**
 * Static hydrated History sources snapshot for consumers that do not need fresh mapping.
 * @type {Array<Object>}
 */
export const HISTORY_SOURCES = getHistorySources();
