/**
 * Maps raw post/document stats into the shared stats field names.
 * Shared by every post adapter so the mapping only lives in one place.
 *
 * @param {Object} [stats={}] - Raw stats object from a post document.
 * @returns {Object} Stats fields using the shared field names.
 */
export function computePostStatsFields(stats = {}) {
  return {
    replies: Number(stats.comments ?? 0),
    retweets: Number(stats.reposts ?? 0),
    likes: Number(stats.likes ?? 0),
    dislikes: Number(stats.dislikes ?? 0),
    views: Number(stats.views ?? 0),
  };
}