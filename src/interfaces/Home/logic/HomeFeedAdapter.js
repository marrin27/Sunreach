import openFeedDetailIfAvailable from "../../../app/next/navigation/openFeedDetailIfAvailable";

function resolveMediaOptions(media = {}, options = {}) {
  return {
    ...options,
    mediaId: options.mediaId ?? media?.id ?? null,
    mediaType: options.mediaType ?? (media?.type === "video" ? "video" : "photo"),
  };
}

export function createHomeFeedBehaviorContract({
  entityType = "news",
  openFeedDetail,
  rememberHomeState,
  captureDetailReturnSnapshot,
  setSelectedNewsId,
  openDiscussion,
} = {}) {
  const openDetail = (entity, options = {}) => {
    if (!entity?.id) return null;

    rememberHomeState?.();
    captureDetailReturnSnapshot?.(entity);

    const openedOnRoute = openFeedDetailIfAvailable({
      openFeedDetail,
      entityType,
      entity,
      options,
    });

    if (openedOnRoute) return openedOnRoute;

    setSelectedNewsId?.(entity.id);
    if (options?.conversationMode === "discursion") {
      openDiscussion?.(entity.id);
    }
    return null;
  };

  return {
    mode: "routed",
    entityType,
    onOpenDetail: openDetail,
    onOpenMedia: (entity, media, options = {}) =>
      openDetail(entity, resolveMediaOptions(media, options)),
  };
}
