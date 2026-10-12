/**
 * Shared news source - neutral module for news pool access.
 *
 * This module breaks the posts↔notifications circular dependency by providing
 * a single news access point that both postEntityResolver and notifications
 * can import without creating a cycle. It wraps buildMockNews with a stable
 * interface: getNewsPool() for bulk access and getNewsById(id) for single
 * lookups, including page-level ids.
 */

import { buildMockNews } from "@/features/posts/entities/news/selectors";

/**
 * Retrieves the full news pool for global resolution.
 *
 * @param {string|Date} [referenceDate] - Optional reference date for date-shifted news.
 * @returns {Array<Object>} Hydrated news records.
 */
export function getNewsPool(referenceDate) {
  return buildMockNews(referenceDate);
}

/**
 * Finds a single news record by id (news-level or page-level).
 *
 * @param {string|number} newsId - News or page id to resolve.
 * @param {string|Date} [referenceDate] - Optional reference date for date-shifted news.
 * @returns {Object|null} Matching news/page record, or null when unresolved.
 */
export function getNewsById(newsId, referenceDate) {
  if (!newsId) return null;

  const normalizedId = String(newsId).trim();
  const pool = getNewsPool(referenceDate);

  for (const news of pool) {
    if (String(news.id) === normalizedId) return news;

    const pageMatch = (news.pages ?? []).find(
      (page) => String(page.id) === normalizedId
    );
    if (pageMatch) return pageMatch;
  }

  return null;
}