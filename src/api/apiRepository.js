/**
 * Payload guards shared by repository adapters that validate backend responses.
 */

/**
 * Checks whether a payload is an array.
 *
 * @param {*} value Payload candidate.
 * @returns {boolean}
 */
export function isArrayPayload(value) {
  return Array.isArray(value);
}

/**
 * Checks whether a payload is a non-null object.
 *
 * @param {*} value Payload candidate.
 * @returns {boolean}
 */
export function isObjectPayload(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
