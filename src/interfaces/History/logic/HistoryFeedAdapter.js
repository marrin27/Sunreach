function resolveMediaOptions(media = {}, options = {}) {
  return {
    ...options,
    mediaId: options.mediaId ?? media?.id ?? null,
    mediaType: options.mediaType ?? (media?.type === "video" ? "video" : "photo"),
  };
}

export function createHistoryFeedBehaviorContract({
  entityType = "news",
  openDetail,
} = {}) {
  return {
    mode: "routed",
    entityType,
    onOpenDetail: (entity, options = {}) => openDetail?.(entity, options),
    onOpenMedia: (entity, media, options = {}) =>
      openDetail?.(entity, resolveMediaOptions(media, options)),
  };
}
