import openPostDetailIfAvailable from "@/application/navigation/bridges/post/openPostDetailIfAvailable";
import { resolvePostMediaOptions } from "@/components/posts/behavior/postBehaviorAdapterUtils";

/**
 * Creates the Forum post behavior contract.
 *
 * Forum posts must preserve forum scope when opening news or opinions. This
 * adapter resolves route context before trying routed navigation and falls back
 * to local detail selection when route navigation is unavailable.
 *
 * @param {Object} config - Forum post adapter dependencies.
 * @param {string} config.entityType - Post entity type.
 * @param {Function} config.openPostDetail - Routed post detail opener.
 * @param {Function} config.resolveRouteContext - Forum route context resolver.
 * @param {Function} config.onFallbackDetail - Embedded fallback detail handler.
 * @param {Function} config.afterOpen - Post-open callback.
 * @returns {Object} Post behavior contract for Forum post items.
 */
export function createForumPostBehaviorContract({
  entityType,
  openPostDetail,
  resolveRouteContext,
  onFallbackDetail,
  afterOpen,
} = {}) {
  const openDetail = (entity, options = {}) => {
    if (!entity?.id || !entityType) return null;

    const routeContext = resolveRouteContext?.(entity) ?? options?.routeContext ?? null;
    const detailOptions = routeContext ? { ...options, routeContext } : options;
    const openedOnRoute = openPostDetailIfAvailable({
      openPostDetail,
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
      openDetail(entity, resolvePostMediaOptions(media, options)),
  };
}
