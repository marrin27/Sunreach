import http from "@/api/httpClient";
import { normalizePaginatedResponse } from "@/api/pagination";
import { toPublishedTimestamp } from "@/contracts/dateResolution";
import { isPublicPost, adaptPostEnvelopeItemToNews } from "@/features/posts";
import { listSearchNewsPage, listSearchNewsResults } from "@/features/search";
import { getCurrentUser } from "@/features/user/repositories/currentUser";
import { ADD_NEWS_TO_LIST_LIMITS } from "./addNewsToList.limits";

/**
 * Sorts news by engagement score.
 *
 * @param {Array<Object>} news - News entries to sort.
 * @returns {Array<Object>} Sorted copy by likes plus renews.
 */
function sortByEngagement(news) {
  return [...news].sort((a, b) => {
    const aScore = (a.stats?.likes ?? 0) + (a.stats?.retweets ?? 0);
    const bScore = (b.stats?.likes ?? 0) + (b.stats?.retweets ?? 0);

    return bScore - aScore;
  });
}

/**
 * Sorts news by the global `publishedAt` date contract.
 *
 * @param {Array<Object>} news - News entries to sort.
 * @returns {Array<Object>} Sorted copy by recency.
 */
function sortByRecency(news) {
  return [...news].sort((a, b) => toPublishedTimestamp(b) - toPublishedTimestamp(a));
}

/**
 * Builds the tabbed add-news dataset from a list of news.
 *
 * @param {Array<Object>} news - News entries.
 * @returns {{top: {news: Array<Object>}, recientes: {news: Array<Object>}}} Tabbed news dataset.
 */
function buildDataset(news, limit = ADD_NEWS_TO_LIST_LIMITS.searchResultsMaxNews) {

  return {
    top: { news: sortByEngagement(news).slice(0, limit) },
    recientes: { news: sortByRecency(news).slice(0, limit) },
  };
}

/**
 * Builds the tabbed dataset from every news item loaded so far, without the
 * first-page cap, so items loaded with "show more" stay visible.
 *
 * @param {Array<Object>} news - News entries.
 * @returns {{top: {news: Array<Object>}, recientes: {news: Array<Object>}}} Tabbed news dataset.
 */
export function buildAddNewsDataset(news) {
  return buildDataset(news, Number.POSITIVE_INFINITY);
}

/**
 * Empty add-news dataset used before the first load finishes.
 *
 * @type {{top: {news: Array<Object>}, recientes: {news: Array<Object>}}}
 */
export const EMPTY_ADD_NEWS_DATASET = buildDataset([]);

/**
 * Loads the add-news dataset made of the current user's own news.
 *
 * It calls `GET /users/{userId}/posts` for the authenticated user.
 *
 * @returns {Promise<{top: {news: Array<Object>}, recientes: {news: Array<Object>}}>} Tabbed news dataset.
 */
export async function listAddNewsDefaultDataset() {
  const userId = String(getCurrentUser()?.id ?? "").trim();
  if (!userId) {
    return EMPTY_ADD_NEWS_DATASET;
  }

  const params = new URLSearchParams({
    limit: String(ADD_NEWS_TO_LIST_LIMITS.searchResultsMaxNews),
  });
  params.append("types", "news");

  const payload = await http.get(`/users/${encodeURIComponent(userId)}/posts?${params.toString()}`);
  const page = normalizePaginatedResponse(payload, adaptPostEnvelopeItemToNews);

  return buildDataset(page.items.filter(isPublicPost));
}

/**
 * Loads the add-news dataset for a search query.
 *
 * @param {string} query - Submitted search text.
 * @returns {Promise<{top: {news: Array<Object>}, recientes: {news: Array<Object>}}>} Tabbed news dataset.
 */
export async function listAddNewsSearchDataset(query) {
  const news = await listSearchNewsResults({ query });

  return buildDataset(news);
}

/**
 * Loads one page of the current user's own news for the add-news flow.
 *
 * It calls `GET /users/{userId}/posts` for the authenticated user.
 *
 * @param {Object} [options]
 * @param {string|null} [options.cursor] - Cursor returned by the previous page.
 * @returns {Promise<{news: Array<Object>, nextCursor: string|null, hasMore: boolean}>} News page.
 */
export async function listAddNewsDefaultPage({ cursor = null } = {}) {
  const userId = String(getCurrentUser()?.id ?? "").trim();
  if (!userId) {
    return { news: [], nextCursor: null, hasMore: false };
  }

  const params = new URLSearchParams({
    limit: String(ADD_NEWS_TO_LIST_LIMITS.searchResultsMaxNews),
  });
  params.append("types", "news");
  const safeCursor = String(cursor ?? "").trim();
  if (safeCursor) {
    params.set("cursor", safeCursor);
  }

  const payload = await http.get(`/users/${encodeURIComponent(userId)}/posts?${params.toString()}`);
  const page = normalizePaginatedResponse(payload, adaptPostEnvelopeItemToNews);

  return {
    news: page.items.filter(isPublicPost),
    nextCursor: page.nextCursor,
    hasMore: page.hasMore,
  };
}

/**
 * Loads one page of news search results for the add-news flow.
 *
 * @param {string} query - Submitted search text.
 * @param {Object} [options]
 * @param {string|null} [options.cursor] - Cursor returned by the previous page.
 * @returns {Promise<{news: Array<Object>, nextCursor: string|null, hasMore: boolean}>} News page.
 */
export async function listAddNewsSearchPage(query, { cursor = null } = {}) {
  const page = await listSearchNewsPage({ query, cursor });

  return { news: page.items, nextCursor: page.nextCursor, hasMore: page.hasMore };
}
