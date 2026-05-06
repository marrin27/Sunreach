/**
 * Opens feed detail when the interaction contract and entity are available.
 *
 * This helper lets UI components request detail navigation without duplicating
 * guard logic around missing handlers or incomplete feed entities.
 *
 * @param {Object} config - Open request config.
 * @param {Function} config.openFeedDetail - Feed navigation contract handler.
 * @param {string} config.entityType - Feed entity type.
 * @param {Object} config.entity - Feed entity to open.
 * @param {Object} [config.options={}] - Additional navigation options.
 * @returns {boolean} True when the handler accepted the open request.
 */
export default function openFeedDetailIfAvailable({
  openFeedDetail,
  entityType,
  entity,
  options = {},
} = {}) {
  if (typeof openFeedDetail !== "function") {
    return false;
  }

  if (!entity?.id || !entityType) {
    return false;
  }

  const openResult = openFeedDetail({
    entityType,
    entity,
    options,
  });

  return Boolean(openResult);
}
