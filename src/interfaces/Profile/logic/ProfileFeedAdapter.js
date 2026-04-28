import openFeedDetailIfAvailable from "../../../app/next/navigation/openFeedDetailIfAvailable";
import { resolveFeedMediaOptions } from "../../../components/feeds/behavior/feedBehaviorAdapterUtils";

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
