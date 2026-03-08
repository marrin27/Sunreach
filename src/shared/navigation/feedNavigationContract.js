function asObject(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}

function normalizeOriginViewKey(value) {
  if (typeof value !== "string") return "";
  return value.trim();
}

export function normalizeDetailOrigin(detailOrigin, options = {}) {
  const base = asObject(detailOrigin);
  const normalizedOriginViewKey = normalizeOriginViewKey(
    options.originViewKey ?? base.originViewKey
  );

  if (!normalizedOriginViewKey) {
    return null;
  }

  return {
    originViewKey: normalizedOriginViewKey,
    originSnapshot: asObject(options.originSnapshot ?? base.originSnapshot),
  };
}

export function resolveFeedReturnPath(_detailOrigin, fallbackPath = "/home") {
  return fallbackPath;
}

function createDisabledFeedNavigationResult() {
  return {
    openFeedDetail: () => null,
    openFeedMedia: () => null,
    closeFeedDetail: ({ fallbackPath = "/home" } = {}) => fallbackPath,
    closeFeedMedia: ({ fallbackPath = "/home" } = {}) => fallbackPath,
  };
}

export function createFeedNavigationContract() {
  return createDisabledFeedNavigationResult();
}

export default createFeedNavigationContract;
