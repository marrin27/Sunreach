export function normalizeDetailOrigin() {
  return null;
}

export function resolveFeedClosePolicy({ fallbackPath = "/home" } = {}) {
  return fallbackPath;
}

export function createFeedDetailRouter() {
  const closeFeedSelection = ({ fallbackPath = "/home" } = {}) => fallbackPath;

  return {
    openFeedDetail: () => null,
    closeFeedSelection,
    closeFeedDetail: closeFeedSelection,
    closeFeedMedia: closeFeedSelection,
  };
}

export default createFeedDetailRouter;
