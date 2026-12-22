/**
 * @typedef {Object} ListSchema
 * @property {string} id - Unique list identifier
 * @property {string} routeId - Route identifier for URL
 * @property {string} name - List name
 * @property {string} description - List description
 * @property {Object} createdBy - Creator profile
 * @property {string} createdBy.id - Creator ID
 * @property {string} createdBy.handle - Creator handle
 * @property {string} createdBy.displayName - Creator display name
 * @property {string} visibility - Visibility level ("public", "private")
 * @property {Array<Object>} news - List of news items in the list
 * @property {number} newsCount - Count of news in the list
 * @property {string} createdAt - ISO 8601 creation timestamp
 * @property {string} [updatedAt] - ISO 8601 update timestamp
 */

/**
 * Validates that an object conforms to ListSchema.
 * @param {*} obj - Object to validate
 * @returns {boolean} True if valid list
 */
export function isValidList(obj) {
  return (
    obj &&
    typeof obj === "object" &&
    typeof obj.id === "string" &&
    typeof obj.name === "string" &&
    typeof obj.createdBy === "object" &&
    typeof obj.visibility === "string" &&
    Array.isArray(obj.news)
  );
}
