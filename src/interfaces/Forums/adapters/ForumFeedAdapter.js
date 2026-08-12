import openFeedDetailIfAvailable from "@/application/navigation/bridges/feed/openFeedDetailIfAvailable";
import { resolveFeedMediaOptions } from "../../../components/feeds/behavior/feedBehaviorAdapterUtils";

/**
 * Creates the Forum feed behavior contract.
 *
 * Forum feeds must preserve forum scope when opening news or opinions. This
 * adapter resolves route context before trying routed navigation and falls back
 * to local detail selection when route navigation is unavailable.
 *
 * @param {Object} config - Forum feed adapter dependencies.
 * @param {string} config.entityType - Feed entity type.
 * @param {Function} config.openFeedDetail - Routed feed detail opener.
 * @param {Function} config.resolveRouteContext - Forum route context resolver.
 * @param {Function} config.onFallbackDetail - Embedded fallback detail handler.
 * @param {Function} config.afterOpen - Post-open callback.
 * @returns {Object} Feed behavior contract for Forum feed items.
 */
export function createForumFeedBehaviorContract({
  entityType,
  openFeedDetail,
  resolveRouteContext,
  onFallbackDetail,
  afterOpen,
} = {}) {
  const openDetail = (entity, options = {}) => {
    if (!entity?.id || !entityType) return null;

    const routeContext = resolveRouteContext?.(entity) ?? options?.routeContext ?? null;
    const detailOptions = routeContext ? { ...options, routeContext } : options;
    const openedOnRoute = openFeedDetailIfAvailable({
      openFeedDetail,
      entityType,
      entity,
      options: detailOptions,
    });

    if (!openedOnRoute) {
      onFallbackDetail?.(entity, detailOptions);
    }

    afterOpen?.(entity, detailOptions, { openedOnRoute, routeContext });
    return openedOnRoute;
  };

  return {
    mode: "routed",
    entityType,
    scopeResolver: resolveRouteContext,
    onOpenDetail: openDetail,
    onOpenMedia: (entity, media, options = {}) =>
      openDetail(entity, resolveFeedMediaOptions(media, options)),
  };
}
