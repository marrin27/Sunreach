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
 * Hydrates a collection of user-backed entries.
 *
 * @param {Array<Object>} [entries=[]] - Raw entries containing user identity fields.
 * @param {Function} hydrateUserEntry - User hydration resolver.
 * @returns {Array<Object>} Entries merged with canonical user identity fields.
 */
export function hydrateUserCollection(entries = [], hydrateUserEntry) {
  return toArray(entries).map((entry) => ({
    ...entry,
    ...hydrateUserEntry(entry),
  }));
}

/**
 * Hydrates a nested comment thread with canonical user identity fields.
 *
 * @param {Array<Object>} [comments=[]] - Raw comment records.
 * @param {Function} hydrateUserEntry - User hydration resolver.
 * @returns {Array<Object>} Hydrated comments with recursively hydrated replies.
 */
export function hydrateCommentThread(comments = [], hydrateUserEntry) {
  return toArray(comments).map((commentItem) => ({
    ...commentItem,
    ...hydrateUserEntry(commentItem),
    replies: hydrateCommentThread(commentItem.replies, hydrateUserEntry),
  }));
}

/**
 * Hydrates news records and their comment threads.
 *
 * @param {Array<Object>} [news=[]] - Raw news records.
 * @param {Function} hydrateUserEntry - User hydration resolver.
 * @param {Object} [options={}] - Hydration options.
 * @param {boolean} [options.withRouteId=true] - Whether to add a string `routeId`.
 * @returns {Array<Object>} Hydrated news records.
 */
export function hydrateNewsCollection(news = [], hydrateUserEntry, options = {}) {
  const { withRouteId = true } = options;

  return toArray(news).map((newsItem) => ({
    ...newsItem,
    ...(withRouteId ? { routeId: String(newsItem.routeId ?? newsItem.id ?? "") } : {}),
    ...hydrateUserEntry(newsItem),
    comments: hydrateCommentThread(newsItem.comments, hydrateUserEntry),
  }));
}
