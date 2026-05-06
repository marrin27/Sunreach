import FeedRouteService from "@/features/feeds/routing/feedRouteService";

/**
 * Derives route scope from a feed entity and optional explicit route context.
 *
 * This is a compatibility wrapper around `FeedRouteService.deriveScope`.
 *
 * @param {string} entityType - Feed entity type.
 * @param {Object|null} [entity=null] - Feed entity used to infer handle/forum scope.
 * @param {Object|null} [routeContext=null] - Explicit route context override.
 * @returns {Object|null} Derived feed route context.
 */
export function deriveFeedRouteContext(entityType, entity = null, routeContext = null) {
  return FeedRouteService.deriveScope({ entityType, entity, routeContext });
}

/**
 * Resolves route context from object-style feed routing arguments.
 *
 * @param {Object} config - Route context config.
 * @param {string} config.entityType - Feed entity type.
 * @param {Object|null} [config.entity=null] - Feed entity used to infer scope.
 * @param {Object|null} [config.routeContext=null] - Explicit route context override.
 * @returns {Object|null} Derived feed route context.
 */
export function resolveFeedRouteContext({
  entityType,
  entity = null,
  routeContext = null,
} = {}) {
  return FeedRouteService.deriveScope({ entityType, entity, routeContext });
}
