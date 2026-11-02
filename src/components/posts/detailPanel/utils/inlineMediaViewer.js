import { normalizeMediaCollection } from "@/application/navigation/bridges/post/media/mediaNormalizers";

/**
 * Builds inline media viewer items for a news or page entry.
 *
 * The returned items include local index and origin metadata so the aggregated
 * viewer can resolve the clicked media even across multi-page news.
 *
 * @param {Object} entry - News or page entry.
 * @param {number} [entryIndex=0] - Page index when entry belongs to pages.
 * @returns {Array<Object>} Inline media items with viewer metadata.
 */
export function buildInlineMediaItems(entry, entryIndex = 0) {
  if (!entry) return [];

  const items = [];
  let localIndex = 0;
  const entryId = entry?.id ?? `page-${entryIndex}`;
  const isPageEntry = Boolean(entry?.isPage);
  const mediaOrigin = isPageEntry ? "page" : "news";
  const pageId = isPageEntry ? entry?.id ?? null : null;
  const pageIndex = isPageEntry ? entryIndex : null;

  normalizeMediaCollection(entry.media ?? [], {
    defaultAlt: entry.mediaAlt ?? "Content related to the post",
    idFactory: (candidate, index) =>
      candidate?.id ??
      candidate?._id ??
      (index === 0
        ? `${entryId}-media-main`
        : `${entryId}-media-${index}`),
  }).forEach((normalizedMainMedia) => {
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
  });

  normalizeMediaCollection(entry.attachments?.media ?? [], {
    defaultAlt: entry.mediaAlt ?? "Content related to the post",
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

/**
 * Builds the full media list for a detail viewer.
 *
 * Root news media appears first, followed by page media in page order.
 *
 * @param {Object} targetNews - News entity shown in detail.
 * @returns {Array<Object>} Aggregated media viewer items.
 */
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

/**
 * Resolves the viewer index from a media click payload.
 *
 * The resolver accepts explicit indices, ids, URLs, origin/local index pairs,
 * and finally falls back to the first media item from the clicked entry.
 *
 * @param {Object} config - Index resolution config.
 * @param {Array<Object>} config.viewerMediaItems - Full viewer media collection.
 * @param {Object} [config.payload={}] - Media click payload.
 * @param {Array<Object>} [config.entryMediaItems=[]] - Media items from the clicked entry.
 * @returns {number} Active viewer index, or -1 when no media exists.
 */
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
