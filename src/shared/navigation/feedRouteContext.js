import FeedRouteService from "@/features/feeds/routing/feedRouteService";

export function deriveFeedRouteContext(entityType, entity = null, routeContext = null) {
  return FeedRouteService.deriveScope({ entityType, entity, routeContext });
}

export function resolveFeedRouteContext({
  entityType,
  entity = null,
  routeContext = null,
} = {}) {
  return FeedRouteService.deriveScope({ entityType, entity, routeContext });
}
