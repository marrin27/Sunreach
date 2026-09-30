/**
 * Date utility functions for working with `publishedAt` timestamps in content entities.
 *
 * Provides helpers to:
 * - Extract `publishedAt` timestamps from entries
 * Normalize entries with timestamp data
 * - Convert various date formats to millisecond timestamps
 *
 * All functions handle null/undefined values gracefully, returning null or 0
 * rather than throwing errors.
 *
 * Contract: every content entity carries exactly two timestamp attributes —
 * `publishedAt` (when the content became visible) and `updatedAt` (last
 * modification). There is no fallback chain between parallel timestamp
 * attributes; a missing value resolves to `null`.
 */

/**
 * Checks if a value is a plain object (not array, null, or primitive).
 * @param {*} value - Value to check
 * @returns {boolean} True if value is a plain object
 * @private
 */
function isObject(value) {
  return value && typeof value === "object" && !Array.isArray(value);
}

/**
 * Extracts the `publishedAt` timestamp from an entry object.
 * Used by all entities (news, opinions, comments, notifications) to track
 * when content was published. Returns `null` when the attribute is absent —
 * it never falls back to `createdAt`, `updatedAt`, or any other parallel
 * timestamp attribute.
 * @param {Object} [entry] - Entry object to extract timestamp from
 * @returns {string|null} The publishedAt value or null if not found
 * @example
 * resolvePublishedAt({ publishedAt: '2024-01-15' }) // => '2024-01-15'
 * resolvePublishedAt({}) // => null
 * resolvePublishedAt(null) // => null
 */
export function resolvePublishedAt(entry) {
  if (!isObject(entry)) return null;
  return entry.publishedAt ?? null;
}

/**
 * Normalizes an entry object to ensure it has a `publishedAt` property.
 * Creates a new object with the timestamp extracted and included.
 * @param {Object} entry - Entry object to normalize
 * @returns {Object} Entry with explicit publishedAt property
 * @example
 * withPublishedAt({ text: 'Hello', publishedAt: '2024-01-15' })
 * // => { text: 'Hello', publishedAt: '2024-01-15' }
 */
export function withPublishedAt(entry) {
  if (!isObject(entry)) return entry;
  const publishedAt = resolvePublishedAt(entry);
  return {
    ...entry,
    publishedAt,
  };
}

/**
 * Converts an entry or date-like value to a millisecond timestamp.
 * Handles entries with `publishedAt`, raw date strings, numbers, and Date objects.
 * @param {Object|string|number|Date} entryOrDateLike - Entry object or date-like value
 * @returns {number} Milliseconds since epoch (0 if invalid)
 * @example
 * toPublishedTimestamp({ publishedAt: '2024-01-15' }) // => 1705276800000
 * toPublishedTimestamp('2024-01-15') // => 1705276800000
 * toPublishedTimestamp(null) // => 0
 */
export function toPublishedTimestamp(entryOrDateLike) {
  const value = isObject(entryOrDateLike) ? resolvePublishedAt(entryOrDateLike) : entryOrDateLike;
  const parsed = new Date(value ?? 0).getTime();
  return Number.isFinite(parsed) ? parsed : 0;
}