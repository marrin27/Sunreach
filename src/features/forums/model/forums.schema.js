/**
 * @typedef {Object} ForumSchema
 * @property {string} id - Unique forum identifier
 * @property {string} routeId - Route identifier for URL
 * @property {string} title - Forum title
 * @property {string} description - Forum description
 * @property {Object} createdBy - Creator/admin profile
 * @property {string} [bannerUrl] - Forum banner image URL
 * @property {string} [bannerAlt] - Banner image alt text
 * @property {Array<string>} rules - Forum rules
 * @property {number} memberCount - Member count
 * @property {number} discussionCount - Discussion count
 * @property {Array<Object>} members - Forum members
 * @property {Array<string>} bannedHandles - Banned user handles
 * @property {Array<string>} tabs - Forum tab ids this forum appears under
 */

/**
 * Validates that an object conforms to ForumSchema.
 * @param {*} obj - Object to validate
 * @returns {boolean} True if valid forum
 */
export function isValidForum(obj) {
  return (
    obj &&
    typeof obj === "object" &&
    typeof obj.id === "string" &&
    typeof obj.title === "string" &&
    typeof obj.description === "string" &&
    typeof obj.createdBy === "object" &&
    Array.isArray(obj.rules) &&
    Array.isArray(obj.members)
  );
}
