import { normalizeMediaCollection, normalizeMediaItem } from "../../shared/media/normalizeMediaItem";

export function buildInlineMediaItems(entry, entryIndex = 0) {
  if (!entry) return [];

  const items = [];
  let localIndex = 0;
  const entryId = entry?.id ?? `page-${entryIndex}`;
  const isPageEntry = Boolean(entry?.isPage);
  const mediaOrigin = isPageEntry ? "page" : "news";
  const pageId = isPageEntry ? entry?.id ?? null : null;
  const pageIndex = isPageEntry ? entryIndex : null;

  if (entry.media) {
    const normalizedMainMedia = normalizeMediaItem(entry.media, {
      idFallback: entry.id ? `${entry.id}-media-main` : `${entryId}-media-main`,
      defaultAlt: entry.mediaAlt ?? "Contenido relacionado con la publicación",
    });

    if (normalizedMainMedia) {
      items.push({
        ...normalizedMainMedia,
        localIndex,
        origin: mediaOrigin,
        pageId,
        pageIndex,
      });
      localIndex += 1;
    }
  }

  normalizeMediaCollection(entry.attachments?.media ?? [], {
    defaultAlt: entry.mediaAlt ?? "Contenido relacionado con la publicación",
    idFactory: (_, index) => `${entryId}-attachment-${index}`,
  }).forEach((normalizedMediaItem) => {
    items.push({
      ...normalizedMediaItem,
      localIndex,
      origin: mediaOrigin,
      pageId,
      pageIndex,
    });
    localIndex += 1;
  });

  return items;
}

export function buildAggregatedViewerMediaItems(targetNews) {
  if (!targetNews) return [];

  const rootItems = buildInlineMediaItems(targetNews, 0);
  const pages = Array.isArray(targetNews.pages) ? targetNews.pages : [];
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

      if (payload.origin === "news") {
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
