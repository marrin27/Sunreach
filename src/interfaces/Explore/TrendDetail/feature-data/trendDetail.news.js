import {
  adaptPostDocumentToUiEntity,
  listPostDocuments,
} from "@/features/posts/repositories";
import { isPublicPost } from "@/features/posts/model/postVisibility";

/**
 * Builds a deterministic numeric seed from a trend identifier.
 *
 * The seed keeps trend news stable across renders without storing duplicated
 * trend-specific news fixtures.
 *
 * @param {string} [value=""] Trend identifier or topic.
 * @returns {number} Stable positive hash.
 */
function hashTrendSeed(value = "") {
  const normalized = String(value ?? "");
  let hash = 0;
  for (let index = 0; index < normalized.length; index += 1) {
    hash = (hash * 31 + normalized.charCodeAt(index)) % 2147483647;
  }
  return Math.abs(hash);
}

/**
 * Selects canonical news rows for a trend detail page.
 *
 * Trend detail projects existing post entities instead of inventing trend-only
 * news. The first row can inherit the trend media so the visual lead matches
 * the selected trend while author, stats, comments, and ids remain backed by
 * the shared post repository.
 *
 * @param {Object|null|undefined} trend Trend descriptor from Explore data.
 * @returns {Array<Object>} Canonical news projections for the trend.
 */
export function buildTrendNews(trend) {
  if (!trend) {
    return [];
  }

  const canonicalNews = listPostDocuments().filter((post) => post.type === "news" && isPublicPost(post));
  if (!canonicalNews.length) {
    return [];
  }

  const selectionSize = 3;
  const seed = hashTrendSeed(trend?.id ?? trend?.topic ?? "trend");

  // Rotate through the canonical post with a deterministic seed so each trend
  // gets a stable but distinct slice without maintaining duplicate mock data.
  return Array.from({ length: Math.min(selectionSize, canonicalNews.length) }, (_, position) => {
    const index = (seed + position) % canonicalNews.length;
    const baseNews = adaptPostDocumentToUiEntity(canonicalNews[index]);

    if (!baseNews) {
      return null;
    }

    return {
      ...baseNews,
      media: position === 0 ? trend.media ?? baseNews.media ?? null : baseNews.media ?? null,
      mediaAlt: position === 0 ? trend.mediaAlt ?? baseNews.mediaAlt ?? null : baseNews.mediaAlt ?? null,
    };
  }).filter(Boolean);
}
