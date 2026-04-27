import openFeedDetailIfAvailable from "../../../app/next/navigation/openFeedDetailIfAvailable";

function resolveMediaOptions(media = {}, options = {}) {
  return {
    ...options,
    mediaId: options.mediaId ?? media?.id ?? null,
    mediaType: options.mediaType ?? (media?.type === "video" ? "video" : "photo"),
  };
}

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
      openDetail(entity, resolveMediaOptions(media, options)),
  };
}
