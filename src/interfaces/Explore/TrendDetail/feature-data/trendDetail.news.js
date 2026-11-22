import { listExploreTrendPosts } from "@/features/explore/repositories/explore.repository";

/**
 * Loads the news shown in a trend detail page.
 *
 * Posts come from `GET /explore/trends/{id}/posts`, so the rows are real posts
 * with their own author, stats and ids. The backend picks them (attached
 * posts, topic matches, then recent public news) until trends are AI-generated.
 * The first row can inherit the trend media so the visual lead matches the
 * selected trend.
 *
 * @param {Object|null|undefined} trend Trend descriptor from Explore data.
 * @returns {Promise<Array<Object>>} News shown under the trend.
 */
export async function listTrendNews(trend) {
  const trendId = String(trend?.id ?? "").trim();
  if (!trendId) {
    return [];
  }

  const news = await listExploreTrendPosts(trendId);

  return news.map((item, position) => {
    if (position !== 0) {
      return item;
    }

    return {
      ...item,
      media: trend.media ?? item.media ?? null,
      mediaAlt: trend.mediaAlt ?? item.mediaAlt ?? null,
    };
  });
}
