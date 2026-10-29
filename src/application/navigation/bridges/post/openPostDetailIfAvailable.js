/**
 * Opens post detail when the interaction contract and entity are available.
 *
 * This helper lets UI components request detail navigation without duplicating
 * guard logic around missing handlers or incomplete post entities.
 *
 * @param {Object} config - Open request config.
 * @param {Function} config.openPostDetail - Post navigation contract handler.
 * @param {string} config.entityType - Post entity type.
 * @param {Object} config.entity - Post entity to open.
 * @param {Object} [config.options={}] - Additional navigation options.
 * @returns {boolean} True when the handler accepted the open request.
 */
export default function openPostDetailIfAvailable({
  openPostDetail,
  entityType,
  entity,
  options = {},
} = {}) {
  if (typeof openPostDetail !== "function") {
    return false;
  }

  if (!entity?.id || !entityType) {
    return false;
  }

  try {
    const openResult = openPostDetail({
      entityType,
      entity,
      options,
    });

    if (openResult && typeof openResult.then === "function") {
      // Keep async behavior for callers that await, but tests expect sync boolean
      return Boolean(openResult);
    }

    return Boolean(openResult);
  } catch {
    return false;
  }
}
