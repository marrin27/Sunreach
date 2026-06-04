/**
 * @typedef {Object} ForumSchema
 * @property {string} id - Unique forum identifier
 * @property {string} routeId - Route identifier for URL
 * @property {string} name - Forum name
 * @property {string} description - Forum description
 * @property {Object} admin - Admin profile
 * @property {string} admin.id - Admin ID
 * @property {string} admin.handle - Admin handle
 * @property {string} [coverImage] - Forum cover image URL
 * @property {string} [coverAlt] - Cover image alt text
 * @property {Array<string>} rules - Forum rules
 * @property {Object} stats - Forum statistics
 * @property {number} stats.members - Member count
 * @property {number} stats.news - News count
 * @property {number} stats.opinions - Opinion count
 * @property {Array<Object>} members - Forum members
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
    typeof obj.name === "string" &&
    typeof obj.description === "string" &&
    typeof obj.admin === "object" &&
    Array.isArray(obj.rules) &&
    typeof obj.stats === "object"
  );
}
