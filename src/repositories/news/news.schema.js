/**
 * @typedef {Object} NewsSchema
 * @property {string} id - Unique news identifier
 * @property {string} displayName - Author display name
 * @property {string} handle - Author handle
 * @property {string} initials - Author initials
 * @property {string} avatarUrl - Author avatar URL
 * @property {string} tone - Tone of the news (e.g., "positive", "negative", "neutral")
 * @property {string} text - News content text
 * @property {string} newsedAt - ISO 8601 timestamp
 * @property {Array<Object>} [media] - Attached media (images, videos)
 * @property {Object} stats - News statistics
 * @property {number} stats.replies - Reply count
 * @property {number} stats.retweets - Retweet count
 * @property {number} stats.likes - Like count
 * @property {number} stats.dislikes - Dislike count
 * @property {number} stats.views - View count
 * @property {Array<Object>} [comments] - Nested comments
 * @property {Object} attachments - Attached content
 * @property {Array<Object>} [attachments.media] - Media attachments
 * @property {Array<Object>} [attachments.links] - Link attachments
 */

/**
 * Validates that an object conforms to NewsSchema.
 * @param {*} obj - Object to validate
 * @returns {boolean} True if valid news
 */
export function isValidNews(obj) {
  return (
    obj &&
    typeof obj === "object" &&
    typeof obj.id === "string" &&
    typeof obj.displayName === "string" &&
    typeof obj.handle === "string" &&
    typeof obj.text === "string" &&
    typeof obj.newsedAt === "string" &&
    typeof obj.stats === "object"
  );
}
