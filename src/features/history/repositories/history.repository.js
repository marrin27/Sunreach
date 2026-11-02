import {
   HISTORY_PEOPLE_DATASET,
   HISTORY_NEWS_DATASET,
   HISTORY_SOURCES_DATASET,
} from "./history.mock";
import { hydrateUserEntry } from "../../user/repositories/selectors";
import { isArrayPayload, resolveApiOrMock } from "@/api/apiRepository";
import { filterPublicPosts } from "@/features/posts/model/postVisibility";

/**
 * Hydrates a user-backed history entry.
 *
 * History people and source entries store user-like fields in mock data, but
 * views should consume the canonical user shape when the handle exists.
 *
 * @param {Object} entry - Raw history entry with user identity fields.
 * @returns {Object} Entry merged with canonical user data.
 */
function hydrateThreadEntry(entry) {
  return {
    ...entry,
    ...hydrateUserEntry(entry),
  };
}

/**
 * Hydrates a history comment and its direct replies.
 *
 * Comments follow the shared comment contract while still allowing user
 * hydration so avatars and display names stay consistent with `users/core.js`.
 *
 * @param {Object} comment - Raw comment from the history dataset.
 * @returns {Object} Hydrated comment with hydrated replies.
 */
function hydrateHistoryComment(comment) {
  return {
    ...comment,
    ...hydrateUserEntry(comment),
    replies: Array.isArray(comment.replies) ? comment.replies.map(hydrateThreadEntry) : [],
  };
}

/**
 * Hydrates a history news item into the global post shape.
 *
 * @param {Object} news - Raw history news item.
 * @returns {Object} News item with canonical user data and hydrated comments.
 */
function hydrateHistoryNews(news) {
  return {
    ...news,
    ...hydrateUserEntry(news),
    comments: Array.isArray(news.comments) ? news.comments.map(hydrateHistoryComment) : [],
  };
}

/**
 * Retrieves hydrated news shown in the History interface.
 *
 * @returns {Array<Object>} History news items following the global news contract.
 */
export function getHistoryNews() {
  return filterPublicPosts(HISTORY_NEWS_DATASET).map(hydrateHistoryNews);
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
    domain: "history",
  }).then(filterPublicPosts);
}

/**
 * Retrieves hydrated user entries shown in History.
 *
 * @returns {Array<Object>} Recently viewed user entries.
 */
export function getHistoryPeople() {
  return HISTORY_PEOPLE_DATASET.map(hydrateThreadEntry);
}

/**
 * Retrieves history people from the backend or mock repository.
 *
 * @returns {Promise<Array<Object>>} Recently viewed user entries.
 */
export function listHistoryPeople() {
  return resolveApiOrMock({
    path: "/history/people",
    mockResolver: getHistoryPeople,
    validate: isArrayPayload,
    domain: "history",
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
    domain: "history",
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
