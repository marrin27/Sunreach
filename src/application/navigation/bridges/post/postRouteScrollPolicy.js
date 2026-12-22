import PostRouteService from "./postRouteService";

/**
 * Normalizes a path value for scroll-policy comparisons.
 *
 * @param {*} [path=""] - Path candidate.
 * @returns {string} Path string or empty string.
 */
function normalizePath(path = "") {
  return typeof path === "string" ? path : "";
}

/**
 * Builds a stable entity key from a post route path.
 *
 * @param {string} path - Post detail or media route path.
 * @returns {string} Entity key such as `news:123`, or a pathname fallback.
 */
export function getPostRouteEntityId(path) {
  const normalizedPath = normalizePath(path);
  const detailRoute = PostRouteService.parseDetailPath(normalizedPath);

  if (detailRoute?.type === "news" || detailRoute?.type === "opinion") {
    const entityId = detailRoute?.params?.newsId ?? detailRoute?.params?.opinionId ?? "";
    return `${detailRoute.type}:${entityId}`;
  }

  const [pathname] = normalizedPath.split("?");
  return pathname || "unknown";
}

/**
 * Determines whether scroll should be restored after closing post media.
 *
 * Scroll restoration is allowed only when returning to the captured origin path
 * from the same post entity, with an optional caller-provided guard.
 *
 * @param {Object} config - Scroll policy config.
 * @param {string} config.fromPath - Current path before restoration.
 * @param {string} config.toPath - Target path after closing media.
 * @param {string} config.expectedOriginPath - Captured origin path.
 * @param {string|number} config.expectedNewsId - Expected post entity id.
 * @param {Function} config.shouldRestoreScroll - Optional restoration guard.
 * @returns {boolean} True when scroll restoration is allowed.
 */
export function shouldRestorePostScroll({
  fromPath,
  toPath,
  expectedOriginPath,
  expectedNewsId,
  shouldRestoreScroll,
}) {
  const normalizedFromPath = normalizePath(fromPath);
  const normalizedToPath = normalizePath(toPath);
  const normalizedOriginPath = normalizePath(expectedOriginPath);

  if (!normalizedFromPath || !normalizedToPath || !normalizedOriginPath) {
    return false;
  }

  if (normalizedToPath !== normalizedOriginPath) {
    return false;
  }

  const fromDetailRoute = PostRouteService.parseDetailPath(normalizedFromPath);

  if (!fromDetailRoute?.type || !["news", "opinion"].includes(fromDetailRoute.type)) {
    return false;
  }

  const fromEntityId = fromDetailRoute?.params?.newsId ?? fromDetailRoute?.params?.opinionId ?? "";

  if (
    expectedNewsId &&
    String(fromEntityId) !== String(expectedNewsId)
  ) {
    return false;
  }

  return typeof shouldRestoreScroll === "function"
    ? Boolean(shouldRestoreScroll(normalizedToPath))
    : true;
}
