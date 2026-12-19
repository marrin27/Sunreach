/**
 * Domain access layer for Explore data. Everything comes from the backend.
 */
import { createEmptyExploreTimelines } from "../model/exploreTabs";
import http from "@/api/httpClient";
import { adaptPostEnvelopeItemToNews, hydrateNews, filterPublicPosts } from "@/features/posts";
import { PAGE_LIMITS } from "@/config/pagination.config";

const EXPLORE_TIMELINES_LIMIT = PAGE_LIMITS.exploreTimelines;

/**
 * Empty timelines with one empty entry list per tab, used as the initial
 * state while the real timelines load.
 *
 * @type {Record<string, { entries: Array<Object> }>}
 */
export const EMPTY_EXPLORE_TIMELINES = createEmptyExploreTimelines();

/**
 * Maps a backend trend to the Explore UI trend shape.
 *
 * `voices` are compact profiles resolved by the backend.
 *
 * @param {Object} trend - Trend returned by the backend.
 * @returns {Object} Trend with `id`, `topic`, `activity`, mentions and voices.
 */
function adaptApiTrendToUiTrend(trend = {}) {
  return {
    id: String(trend._id ?? trend.id ?? ""),
    topic: trend.topic ?? "",
    description: trend.description ?? "",
    media: trend.media ?? undefined,
    mediaAlt: trend.mediaAlt ?? undefined,
    activity: trend.activityLabel ?? null,
    mentionsCount: trend.mentionsCount ?? undefined,
    mentionsUnit: trend.mentionsUnit ?? "mentions",
    voices: Array.isArray(trend.voices) ? trend.voices : [],
  };
}

/**
 * Retrieves Explore timelines from the backend.
 *
 * It calls `GET /explore/timelines` and groups the trends by tab.
 *
 * @returns {Promise<Object<string, Object>>} Explore timelines by tab id.
 */
export async function listExploreTimelines() {
  const payload = await http.get(`/explore/timelines?limit=${EXPLORE_TIMELINES_LIMIT}`);
  if (!Array.isArray(payload?.items)) {
    throw new Error("Invalid explore timelines response");
  }

  const timelines = createEmptyExploreTimelines();

  payload.items.forEach((trend) => {
    const tabId = trend.tabId;
    if (!timelines[tabId]) {
      timelines[tabId] = { entries: [] };
    }
    timelines[tabId].entries.push(adaptApiTrendToUiTrend(trend));
  });

  return timelines;
}

/**
 * Retrieves compact Explore trends from the backend.
 *
 * @param {number} [limit=3] Maximum number of trends to return.
 * @returns {Promise<Array<Object>>} Compact trend records.
 */
export async function listExploreParaTiTopTrends(limit = 3) {
  const payload = await http.get(`/explore/top-trends?limit=${encodeURIComponent(limit)}`);
  if (!Array.isArray(payload?.items)) {
    throw new Error("Invalid top trends response");
  }

  return payload.items.map((trend) => ({
    id: String(trend._id ?? trend.id ?? ""),
    topic: trend.topic ?? "",
    meta: trend.activityLabel ?? trend.description ?? "",
  }));
}

/**
 * Retrieves one page of the news shown under a trend
 * (`GET /explore/trends/{id}/posts`).
 *
 * The backend decides the selection (attached posts, then topic matches, then
 * recent public news), so the detail is not empty while trends have no real
 * post association yet.
 *
 * @param {string} trendId Trend id.
 * @param {Object} [options] Query options.
 * @param {number} [options.limit=20] Maximum number of posts.
 * @param {string|null} [options.cursor] Cursor returned by the previous page.
 * @returns {Promise<{items: Array<Object>, nextCursor: string|null, hasMore: boolean}>} News page.
 */
export async function listExploreTrendPostsPage(trendId, { limit = 20, cursor = null } = {}) {
  const safeTrendId = String(trendId ?? "").trim();
  if (!safeTrendId) {
    return { items: [], nextCursor: null, hasMore: false };
  }

  const params = new URLSearchParams({ limit: String(limit) });
  const safeCursor = String(cursor ?? "").trim();
  if (safeCursor) {
    params.set("cursor", safeCursor);
  }

  const payload = await http.get(
    `/explore/trends/${encodeURIComponent(safeTrendId)}/posts?${params.toString()}`
  );
  if (!Array.isArray(payload?.items)) {
    throw new Error("Invalid trend posts response");
  }

  const nextCursor = String(payload.nextCursor ?? "").trim() || null;
  return {
    items: filterPublicPosts(
      payload.items.map((item) => hydrateNews(adaptPostEnvelopeItemToNews(item)))
    ),
    nextCursor,
    hasMore: Boolean(payload.hasMore ?? nextCursor),
  };
}

/**
 * Retrieves the first page of news shown under a trend.
 *
 * @param {string} trendId Trend id.
 * @param {Object} [options] Query options.
 * @param {number} [options.limit=20] Maximum number of posts.
 * @returns {Promise<Array<Object>>} News entities.
 */
export async function listExploreTrendPosts(trendId, { limit = 20 } = {}) {
  return (await listExploreTrendPostsPage(trendId, { limit })).items;
}
