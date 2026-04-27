import FeedRouteService from "../feedRouteService";

export function buildNewsPath(newsId) {
  return FeedRouteService.buildDetailPath({ entityType: "news", entityId: newsId });
}

export function buildOpinionPath(opinionId) {
  return FeedRouteService.buildDetailPath({ entityType: "opinion", entityId: opinionId });
}

export function buildFeedMediaViewerPath(basePath, mediaId, mediaType = "photo") {
  return FeedRouteService.buildMediaPathFromDetailPath(basePath, mediaId, mediaType);
}

export function parseDetailRoute(pathname = "") {
  return FeedRouteService.parseDetailPath(pathname);
}

export function buildScopedFeedEntityPath(type, id, routeContext = null) {
  return FeedRouteService.buildDetailPath({
    entityType: type,
    entityId: id,
    routeContext,
  });
}

export function buildFeedEntityPath(type, id, routeContext = null) {
  return buildScopedFeedEntityPath(type, id, routeContext);
}
