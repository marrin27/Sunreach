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

  openFeedDetail({
    entityType,
    entity,
    options,
  });

  return true;
}
