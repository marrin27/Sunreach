export function normalizeDetailOrigin() {
  return null;
}

export function resolveFeedClosePolicy({ fallbackPath = "/home" } = {}) {
  return fallbackPath;
}

export function createFeedDetailRouter() {
  return {
    openFeedDetail: () => null,
    closeFeedDetail: ({ fallbackPath = "/home" } = {}) => fallbackPath,
    closeFeedMedia: ({ fallbackPath = "/home" } = {}) => fallbackPath,
  };
}

export default createFeedDetailRouter;
