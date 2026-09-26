import openPostDetailIfAvailable from "@/application/navigation/bridges/post/openPostDetailIfAvailable";
import { resolvePostMediaOptions } from "@/components/posts/behavior/postBehaviorAdapterUtils";

/**
 * Creates the Profile post behavior contract.
 *
 * Profile posts can open news or opinions in profile-scoped routes. The adapter
 * preserves the origin path, resolves route context, persists profile state, and
 * falls back to embedded detail when routed navigation is unavailable.
 *
 * @param {Object} config - Profile post adapter dependencies.
 * @param {string} config.entityType - Post entity type.
 * @param {Function} config.openPostDetail - Routed post detail opener.
 * @param {Function} config.resolveRouteContext - Profile route context resolver.
 * @param {string} config.originPath - Profile route origin path.
 * @param {Function} config.rememberProfileState - Profile state persistence callback.
 * @param {Function} config.onFallbackDetail - Embedded fallback detail handler.
 * @param {Function} config.afterOpen - Post-open callback.
 * @returns {Object} Post behavior contract for Profile post items.
 */
export function createProfilePostBehaviorContract({
  entityType,
  openPostDetail,
  resolveRouteContext,
  originPath,
  rememberProfileState,
  onFallbackDetail,
  afterOpen,
} = {}) {
  const openDetail = (entity, options = {}) => {
    if (!entity?.id || !entityType) return null;

    const routeContext = resolveRouteContext?.(entity) ?? options?.routeContext ?? null;
    const detailOptions = {
      ...options,
      ...(originPath && !options.originPath ? { originPath } : {}),
      ...(routeContext ? { routeContext } : {}),
    };

    rememberProfileState?.();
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
