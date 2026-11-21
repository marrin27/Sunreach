import http from "@/api/httpClient";
import { normalizePaginatedResponse } from "@/api/pagination";
import { toPublishedTimestamp } from "@/contracts/dateResolution";
import { isPublicPost } from "@/features/posts/model/postVisibility";
import { adaptPostEnvelopeItemToNews } from "@/features/posts/repositories/postEnvelopeAdapter";
import { listSearchNewsResults } from "@/features/search/repositories/search.repository";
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
function buildDataset(news) {
  const limit = ADD_NEWS_TO_LIST_LIMITS.searchResultsMaxNews;

  return {
    top: { news: sortByEngagement(news).slice(0, limit) },
    recientes: { news: sortByRecency(news).slice(0, limit) },
  };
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
