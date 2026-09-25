/**
 * Resolves media open options from a media item and caller options.
 *
 * Caller-provided `mediaId` and `mediaType` win so adapters can override the
 * selected media while still deriving sensible defaults from card media items.
 *
 * @param {Object} [media={}] - Media item selected by the user.
 * @param {Object} [options={}] - Existing post open options.
 * @returns {Object} Options with `mediaId` and `mediaType`.
 */
export function resolveFeedMediaOptions(media = {}, options = {}) {
  return {
    ...options,
    mediaId: options.mediaId ?? media?.id ?? null,
    mediaType: options.mediaType ?? (media?.type === "video" ? "video" : "photo"),
  };
}
