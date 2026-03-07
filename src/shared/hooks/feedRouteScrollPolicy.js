import { parseDetailRoute } from "../../app/navigation/config/detailRoutes.config";

function normalizePath(path = "") {
  return typeof path === "string" ? path : "";
}

export function getFeedRouteEntityId(path) {
  const normalizedPath = normalizePath(path);
  const detailRoute = parseDetailRoute(normalizedPath);

  if (detailRoute?.type === "post") {
    return `post:${detailRoute.params.postId ?? ""}`;
  }

  const [pathname] = normalizedPath.split("?");
  return pathname || "unknown";
}

export function shouldRestoreFeedScroll({
  fromPath,
  toPath,
  expectedOriginPath,
  expectedPostId,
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

  const fromDetailRoute = parseDetailRoute(normalizedFromPath);

  if (fromDetailRoute?.type !== "post") {
    return false;
  }

  if (
    expectedPostId &&
    String(fromDetailRoute?.params?.postId ?? "") !== String(expectedPostId)
  ) {
    return false;
  }

  return typeof shouldRestoreScroll === "function"
    ? Boolean(shouldRestoreScroll(normalizedToPath))
    : true;
}

