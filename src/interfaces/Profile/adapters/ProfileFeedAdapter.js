import openFeedDetailIfAvailable from "@/application/navigation/bridges/feed/openFeedDetailIfAvailable";
import { resolveFeedMediaOptions } from "../../../components/feeds/behavior/feedBehaviorAdapterUtils";

/**
 * Creates the Profile feed behavior contract.
 *
 * Profile feeds can open news or opinions in profile-scoped routes. The adapter
 * preserves the origin path, resolves route context, persists profile state, and
 * falls back to embedded detail when routed navigation is unavailable.
 *
 * @param {Object} config - Profile feed adapter dependencies.
 * @param {string} config.entityType - Feed entity type.
 * @param {Function} config.openFeedDetail - Routed feed detail opener.
 * @param {Function} config.resolveRouteContext - Profile route context resolver.
 * @param {string} config.originPath - Profile route origin path.
 * @param {Function} config.rememberProfileState - Profile state persistence callback.
 * @param {Function} config.onFallbackDetail - Embedded fallback detail handler.
 * @param {Function} config.afterOpen - Post-open callback.
 * @returns {Object} Feed behavior contract for Profile feed items.
 */
export function createProfileFeedBehaviorContract({
  entityType,
  openFeedDetail,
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
