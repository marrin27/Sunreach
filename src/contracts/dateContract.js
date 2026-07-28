/**
 * Date utility functions for working with newsedAt timestamps in feed entities.
 * 
 * Provides helpers to:
 * - Extract newsedAt timestamps from entries
 * - Normalize entries with timestamp data
 * - Convert various date formats to millisecond timestamps
 * 
 * All functions handle null/undefined values gracefully, returning null or 0
 * rather than throwing errors.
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
 * Extracts the newsedAt timestamp from an entry object.
 * Used by all entities (news, opinions, comments) to track when content was published.
 * Falls back to `publishedAt`, then `createdAt` when `newsedAt` is absent.
 * @param {Object} [entry] - Entry object to extract timestamp from
 * @returns {number|string|null} The newsedAt value or null if not found
 * @example
 * resolveNewsedAt({ newsedAt: '2024-01-15' }) // => '2024-01-15'
 * resolveNewsedAt({ publishedAt: '2024-01-15' }) // => '2024-01-15'
 * resolveNewsedAt({ createdAt: '2024-01-15' }) // => '2024-01-15'
 * resolveNewsedAt(null) // => null
 */
export function resolveNewsedAt(entry) {
  if (!isObject(entry)) return null;
  return entry.newsedAt ?? entry.publishedAt ?? entry.createdAt ?? null;
}

/**
 * Normalizes an entry object to ensure it has a newsedAt property.
 * Creates a new object with the timestamp extracted and included.
 * @param {Object} entry - Entry object to normalize
 * @returns {Object} Entry with explicit newsedAt property
 * @example
 * withNewsedAt({ text: 'Hello', newsedAt: '2024-01-15' })
 * // => { text: 'Hello', newsedAt: '2024-01-15' }
 */
export function withNewsedAt(entry) {
  if (!isObject(entry)) return entry;
  const newsedAt = resolveNewsedAt(entry);
  return {
    ...entry,
    newsedAt,
  };
}

/**
 * Converts an entry or date-like value to a millisecond timestamp.
 * Handles entries with newsedAt, raw date strings, numbers, and Date objects.
 * @param {Object|string|number|Date} entryOrDateLike - Entry object or date-like value
 * @returns {number} Milliseconds since epoch (0 if invalid)
 * @example
 * toNewsTimestamp({ newsedAt: '2024-01-15' }) // => 1705276800000
 * toNewsTimestamp('2024-01-15') // => 1705276800000
 * toNewsTimestamp(null) // => 0
 */
export function toNewsTimestamp(entryOrDateLike) {
  const value = isObject(entryOrDateLike) ? resolveNewsedAt(entryOrDateLike) : entryOrDateLike;
  const parsed = new Date(value ?? 0).getTime();
  return Number.isFinite(parsed) ? parsed : 0;
}
