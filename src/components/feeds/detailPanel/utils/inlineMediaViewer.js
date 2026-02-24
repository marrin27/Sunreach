export function buildInlineMediaItems(entry, entryIndex = 0) {
  if (!entry) return [];

  const items = [];
  let localIndex = 0;
  const entryId = entry?.id ?? `page-${entryIndex}`;
  const isPageEntry = Boolean(entry?.isPage);
  const mediaOrigin = isPageEntry ? "page" : "post";
  const pageId = isPageEntry ? entry?.id ?? null : null;
  const pageIndex = isPageEntry ? entryIndex : null;

  if (entry.media) {
    const mediaIsVideo = typeof entry.media === "object" && entry.media.type === "video";
    const mediaUrl = typeof entry.media === "string" ? entry.media : entry.media.url;

    if (mediaUrl) {
      items.push({
        id: entry.id ? `${entry.id}-media-main` : `${entryId}-media-main`,
        url: mediaUrl,
        alt: entry.mediaAlt ?? entry.media?.alt ?? "Contenido relacionado con la publicación",
        type: mediaIsVideo ? "video" : "image",
        poster: entry.media?.poster ?? entry.media?.previewUrl ?? entry.media?.thumbnail,
        aspectRatio: entry.media?.aspectRatio ?? null,
        objectFit: entry.media?.objectFit ?? null,
        localIndex,
        origin: mediaOrigin,
        pageId,
        pageIndex,
      });
      localIndex += 1;
    }
  }

  if (Array.isArray(entry.attachments?.media)) {
    entry.attachments.media.forEach((item) => {
      const url =
        (typeof item === "string" && item) ||
        item?.url ||
        item?.previewUrl ||
        item?.src;

      if (!url) return;

      items.push({
        id: item?.id ?? `${entryId}-attachment-${localIndex}`,
        url,
        alt: item?.alt ?? entry.mediaAlt ?? "Contenido relacionado con la publicación",
        type: item?.type ?? "image",
        poster: item?.poster ?? item?.thumbnail ?? item?.previewUrl,
        aspectRatio: item?.aspectRatio ?? null,
        objectFit: item?.objectFit ?? null,
        localIndex,
        origin: mediaOrigin,
        pageId,
        pageIndex,
      });
      localIndex += 1;
    });
  }

  return items;
}

export function buildAggregatedViewerMediaItems(targetPost) {
  if (!targetPost) return [];

  const rootItems = buildInlineMediaItems(targetPost, 0);
  const pages = Array.isArray(targetPost.pages) ? targetPost.pages : [];
  if (!pages.length) {
    return rootItems;
  }

  const pageItems = pages.flatMap((page, pageIndex) =>
    buildInlineMediaItems({ ...page, isPage: true }, pageIndex)
  );

  return [...rootItems, ...pageItems];
}

export function resolveViewerMediaIndex({ viewerMediaItems, payload = {}, entryMediaItems = [] }) {
  if (!Array.isArray(viewerMediaItems) || !viewerMediaItems.length) {
    return -1;
  }

  const explicitIndex = Number.isFinite(payload?.mediaIndex) ? payload.mediaIndex : null;
  let nextIndex = explicitIndex ?? -1;

  if (nextIndex < 0 && payload?.id) {
    nextIndex = viewerMediaItems.findIndex((mediaItem) => mediaItem.id === payload.id);
  }

  if (nextIndex < 0 && payload?.url) {
    nextIndex = viewerMediaItems.findIndex((mediaItem) => mediaItem.url === payload.url);
  }

  if (nextIndex < 0 && payload?.origin) {
    nextIndex = viewerMediaItems.findIndex((mediaItem) => {
      if (mediaItem.origin !== payload.origin) return false;

      if (payload.origin === "page") {
        if (payload.pageId && mediaItem.pageId) {
          return mediaItem.pageId === payload.pageId && mediaItem.localIndex === payload.localIndex;
        }
        if (Number.isFinite(payload.pageIndex)) {
          return mediaItem.pageIndex === payload.pageIndex && mediaItem.localIndex === payload.localIndex;
        }
      }

      if (payload.origin === "post") {
        return mediaItem.localIndex === payload.localIndex;
      }

      return false;
    });
  }

  if (nextIndex < 0 && entryMediaItems.length) {
    const firstEntryMedia = entryMediaItems[0];
    nextIndex = viewerMediaItems.findIndex((mediaItem) => mediaItem.id === firstEntryMedia.id);
  }

  if (nextIndex < 0 || nextIndex >= viewerMediaItems.length) {
    return 0;
  }

  return nextIndex;
}
