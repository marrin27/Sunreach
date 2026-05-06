import { HOME_PATH } from "@/application/navigation/paths";

/**
 * Returns a plain object or an empty object for invalid input.
 *
 * @param {*} value - Candidate value.
 * @returns {Object} Plain object value or empty fallback.
 */
function asObject(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}

/**
 * Normalizes a route segment-like value by trimming wrapping slashes.
 *
 * @param {*} value - Segment candidate.
 * @returns {string} Sanitized segment or empty string.
 */
function sanitizeSegment(value) {
  if (value === null || value === undefined) return "";
  return String(value).trim().replace(/^\/+|\/+$/g, "");
}

/**
 * Normalizes a path value for storage in feed selection state.
 *
 * @param {*} value - Path candidate.
 * @param {string} [fallback=HOME_PATH] - Fallback path for invalid values.
 * @returns {string} Absolute route path.
 */
function normalizePath(value, fallback = HOME_PATH) {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  if (!trimmed) return fallback;
  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
}

/**
 * Normalizes feed selection state shared between list views and detail routes.
 *
 * Selection state is intentionally compact and serializable so it can be stored
 * in page memory, passed through navigation state, and compared reliably.
 *
 * @param {Object|null} selection - Existing selection to normalize.
 * @param {Object} [overrides={}] - Field overrides applied after `selection`.
 * @returns {Object|null} Normalized selection, or null without type/id.
 */
export function normalizeFeedSelection(selection, overrides = {}) {
  const base = asObject(selection);
  const type = sanitizeSegment(overrides.type ?? base.type);
  const id = sanitizeSegment(overrides.id ?? base.id);

  if (!type || !id) {
    return null;
  }

  const origin = sanitizeSegment(overrides.origin ?? base.origin);
  const ownerSection = sanitizeSegment(overrides.ownerSection ?? base.ownerSection);
  const ownerViewKey = sanitizeSegment(overrides.ownerViewKey ?? base.ownerViewKey);
  const originPath = normalizePath(overrides.originPath ?? base.originPath ?? HOME_PATH, HOME_PATH);
  const snapshot = asObject(overrides.snapshot ?? base.snapshot);
  const mediaId = sanitizeSegment(overrides.mediaId ?? base.mediaId);

  return {
    type,
    id,
    ...(origin ? { origin } : {}),
    ...(ownerSection ? { ownerSection } : {}),
    ...(ownerViewKey ? { ownerViewKey } : {}),
    ...(originPath ? { originPath } : {}),
    snapshot,
    ...(mediaId ? { mediaId } : {}),
  };
}

/**
 * Creates a normalized feed selection from explicit fields.
 *
 * @param {Object} config - Selection fields.
 * @param {string} config.type - Feed entity type.
 * @param {string|number} config.id - Feed entity id.
 * @param {string} [config.origin] - Origin section or view key.
 * @param {string} [config.ownerSection] - Owning application section.
 * @param {string} [config.ownerViewKey] - Owning view state key.
 * @param {string} [config.originPath] - Path to return to when closing detail.
 * @param {Object} [config.snapshot] - View state snapshot captured before opening.
 * @param {string|number} [config.mediaId] - Optional active media id.
 * @returns {Object|null} Normalized feed selection.
 */
export function createFeedSelection({
  type,
  id,
  origin,
  ownerSection,
  ownerViewKey,
  originPath,
  snapshot,
  mediaId,
} = {}) {
  return normalizeFeedSelection(null, {
    type,
    id,
    origin,
    ownerSection,
    ownerViewKey,
    originPath,
    snapshot,
    mediaId,
  });
}

/**
 * Checks whether two selections point to the same feed entity.
 *
 * @param {Object|null} a - First selection candidate.
 * @param {Object|null} b - Second selection candidate.
 * @returns {boolean} True when both selections normalize to the same type/id.
 */
export function isSameFeedEntity(a, b) {
  const left = normalizeFeedSelection(a);
  const right = normalizeFeedSelection(b);
  if (!left || !right) return false;
  return left.type === right.type && left.id === right.id;
}
