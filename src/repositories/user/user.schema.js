/**
 * @typedef {Object} UserSchema
 * @property {string} id - Unique user identifier
 * @property {string} displayName - Display name of the user
 * @property {string} handle - Unique handle (e.g., @username)
 * @property {string} initials - User initials (2-3 chars)
 * @property {string} [avatarUrl] - URL to avatar image
 * @property {string} [avatarColor] - Color for avatar fallback
 * @property {string} [coverImage] - URL to cover image
 * @property {string} [bio] - User biography
 * @property {string} [location] - User location
 * @property {string} [website] - User website URL
 * @property {string} joined - Date joined (ISO 8601)
 * @property {Object} stats - User statistics
 * @property {number} stats.following - Count of users followed
 * @property {number} stats.followers - Count of followers
 * @property {number} stats.news - Count of news posted
 * @property {number} stats.highlights - Count of highlighted items
 * @property {Array<Object>} [highlights] - Highlighted content
 * @property {Array<Object>} [mutualConnections] - Mutual connections
 * @property {Array<Object>} [recommendedUsers] - Recommended users
 * @property {Array<Object>} [timeline] - User timeline items
 */

/**
 * Validates that an object conforms to UserSchema.
 * @param {*} obj - Object to validate
 * @returns {boolean} True if valid user
 */
export function isValidUser(obj) {
  return (
    obj &&
    typeof obj === "object" &&
    typeof obj.id === "string" &&
    typeof obj.displayName === "string" &&
    typeof obj.handle === "string" &&
    typeof obj.initials === "string" &&
    typeof obj.stats === "object" &&
    typeof obj.stats.following === "number" &&
    typeof obj.stats.followers === "number"
  );
}
