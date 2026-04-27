export function resolveFeedMediaOptions(media = {}, options = {}) {
  return {
    ...options,
    mediaId: options.mediaId ?? media?.id ?? null,
    mediaType: options.mediaType ?? (media?.type === "video" ? "video" : "photo"),
  };
}
