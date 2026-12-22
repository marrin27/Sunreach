import { listExploreTrendPostsPage } from "@/features/explore/repositories/explore.repository";

/**
 * Loads one page of the news shown in a trend detail page.
 *
 * Posts come from `GET /explore/trends/{id}/posts`, so the rows are real posts
 * with their own author, stats and ids. The backend picks them (attached
 * posts, topic matches, then recent public news) until trends are AI-generated.
 *
 * @param {Object|null|undefined} trend Trend descriptor from Explore data.
 * @param {Object} [options] Page options.
 * @param {string|null} [options.cursor] Cursor returned by the previous page.
 * @returns {Promise<{items: Array<Object>, nextCursor: string|null, hasMore: boolean}>} News page.
 */
export async function listTrendNewsPage(trend, { cursor = null } = {}) {
  const trendId = String(trend?.id ?? "").trim();
  if (!trendId) {
    return { items: [], nextCursor: null, hasMore: false };
  }

  return listExploreTrendPostsPage(trendId, { cursor });
}

/**
 * Loads the first page of the news shown in a trend detail page.
 *
 * @param {Object|null|undefined} trend Trend descriptor from Explore data.
 * @returns {Promise<Array<Object>>} News shown under the trend.
 */
export async function listTrendNews(trend) {
  return (await listTrendNewsPage(trend)).items;
}
