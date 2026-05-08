/**
 * Returns an array or an empty array for invalid input.
 *
 * @param {*} value - Candidate value.
 * @returns {Array} Array value or empty fallback.
 */
function toArray(value) {
  return Array.isArray(value) ? value : [];
}

/**
 * Hydrates a collection of profile-backed entries.
 *
 * @param {Array<Object>} [entries=[]] - Raw entries containing profile identity fields.
 * @param {Function} hydrateProfileEntry - Profile hydration resolver.
 * @returns {Array<Object>} Entries merged with canonical profile identity fields.
 */
export function hydrateProfileCollection(entries = [], hydrateProfileEntry) {
  return toArray(entries).map((entry) => ({
    ...entry,
    ...hydrateProfileEntry(entry),
  }));
}

/**
 * Hydrates a nested comment thread with canonical profile identity fields.
 *
 * @param {Array<Object>} [comments=[]] - Raw comment records.
 * @param {Function} hydrateProfileEntry - Profile hydration resolver.
 * @returns {Array<Object>} Hydrated comments with recursively hydrated replies.
 */
export function hydrateCommentThread(comments = [], hydrateProfileEntry) {
  return toArray(comments).map((comment) => ({
    ...comment,
    ...hydrateProfileEntry(comment),
    replies: hydrateCommentThread(comment.replies, hydrateProfileEntry),
  }));
}

/**
 * Hydrates news records and their comment threads.
 *
 * @param {Array<Object>} [news=[]] - Raw news records.
 * @param {Function} hydrateProfileEntry - Profile hydration resolver.
 * @param {Object} [options={}] - Hydration options.
 * @param {boolean} [options.withRouteId=true] - Whether to add a string `routeId`.
 * @returns {Array<Object>} Hydrated news records.
 */
export function hydrateNewsCollection(news = [], hydrateProfileEntry, options = {}) {
  const { withRouteId = true } = options;

  return toArray(news).map((news) => ({
    ...news,
    ...(withRouteId ? { routeId: String(news.routeId ?? news.id ?? "") } : {}),
    ...hydrateProfileEntry(news),
    comments: hydrateCommentThread(news.comments, hydrateProfileEntry),
  }));
}
