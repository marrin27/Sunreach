import { HOME_PATH } from "@/application/routing/paths";
import {
  asObject,
  normalizeRoutePath,
  sanitizeRouteSegment,
} from "@/application/navigation/originViewPaths";

/**
 * Normalizes post selection state shared between list views and detail routes.
 *
 * Selection state is intentionally compact and serializable so it can be stored
 * in page memory, passed through navigation state, and compared reliably.
 *
 * @param {Object|null} selection - Existing selection to normalize.
 * @param {Object} [overrides={}] - Field overrides applied after `selection`.
 * @returns {Object|null} Normalized selection, or null without type/id.
 */
export function normalizePostSelection(selection, overrides = {}) {
  const base = asObject(selection);
  const type = sanitizeRouteSegment(overrides.type ?? base.type);
  const id = sanitizeRouteSegment(overrides.id ?? base.id);

  if (!type || !id) {
    return null;
  }

  const origin = sanitizeRouteSegment(overrides.origin ?? base.origin);
  const ownerSection = sanitizeRouteSegment(overrides.ownerSection ?? base.ownerSection);
  const ownerViewKey = sanitizeRouteSegment(overrides.ownerViewKey ?? base.ownerViewKey);
  const originPath = normalizeRoutePath(overrides.originPath ?? base.originPath ?? HOME_PATH, HOME_PATH);
  const snapshot = asObject(overrides.snapshot ?? base.snapshot);
  const mediaId = sanitizeRouteSegment(overrides.mediaId ?? base.mediaId);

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
 * Creates a normalized post selection from explicit fields.
 *
 * @param {Object} config - Selection fields.
 * @param {string} config.type - Post entity type.
 * @param {string|number} config.id - Post entity id.
 * @param {string} [config.origin] - Origin section or view key.
 * @param {string} [config.ownerSection] - Owning application section.
 * @param {string} [config.ownerViewKey] - Owning view state key.
 * @param {string} [config.originPath] - Path to return to when closing detail.
 * @param {Object} [config.snapshot] - View state snapshot captured before opening.
 * @param {string|number} [config.mediaId] - Optional active media id.
 * @returns {Object|null} Normalized post selection.
 */
export function createPostSelection({
  type,
  id,
  origin,
  ownerSection,
  ownerViewKey,
  originPath,
  snapshot,
  mediaId,
} = {}) {
  return normalizePostSelection(null, {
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
 * Checks whether two selections point to the same post entity.
 *
 * @param {Object|null} a - First selection candidate.
 * @param {Object|null} b - Second selection candidate.
 * @returns {boolean} True when both selections normalize to the same type/id.
 */
export function isSamePostEntity(a, b) {
  const left = normalizePostSelection(a);
  const right = normalizePostSelection(b);
  if (!left || !right) return false;
  return left.type === right.type && left.id === right.id;
}
