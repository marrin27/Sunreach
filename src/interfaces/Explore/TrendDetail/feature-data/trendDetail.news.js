import { listSearchNewsResults } from "@/features/search/repositories/search.repository";

/**
 * Loads the news shown in a trend detail page.
 *
 * The trend topic is searched with `GET /search/news`, so the rows are real
 * posts with their own author, stats and ids. The first row can inherit the
 * trend media so the visual lead matches the selected trend.
 *
 * @param {Object|null|undefined} trend Trend descriptor from Explore data.
 * @returns {Promise<Array<Object>>} News matching the trend topic.
 */
export async function listTrendNews(trend) {
  const topic = String(trend?.topic ?? "").trim();
  if (!topic) {
    return [];
  }

  const news = await listSearchNewsResults({ query: topic });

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
