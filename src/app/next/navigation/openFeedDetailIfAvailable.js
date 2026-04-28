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
