import FeedRouteService from "@/features/feeds/routing/feedRouteService";

function normalizePath(path = "") {
  return typeof path === "string" ? path : "";
}

export function getFeedRouteEntityId(path) {
  const normalizedPath = normalizePath(path);
  const detailRoute = FeedRouteService.parseDetailPath(normalizedPath);

  if (detailRoute?.type === "news" || detailRoute?.type === "opinion") {
    const entityId = detailRoute?.params?.newsId ?? detailRoute?.params?.opinionId ?? "";
    return `${detailRoute.type}:${entityId}`;
  }

  const [pathname] = normalizedPath.split("?");
  return pathname || "unknown";
}

export function shouldRestoreFeedScroll({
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

  const fromDetailRoute = FeedRouteService.parseDetailPath(normalizedFromPath);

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
