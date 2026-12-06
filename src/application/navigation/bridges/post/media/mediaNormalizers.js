/**
 * App-layer media normalization utilities.
 *
 * Pure functions for normalizing post media items and building viewer media
 * collections. Relocated here from the component layer so the application
 * navigation bridges no longer import from @/components.
 */

const VIDEO_EXTENSIONS = [".mp4", ".webm", ".mov", ".m4v", ".ogg", ".ogv", ".m3u8"];

function isObject(value) {
  return value !== null && typeof value === "object";
}

function inferMediaType(candidate, resolvedUrl) {
  const rawType = isObject(candidate) ? candidate.type : null;

  if (typeof rawType === "string" && rawType.trim()) {
    const normalizedType = rawType.trim().toLowerCase();
    if (normalizedType.includes("video")) {
      return "video";
    }
    return "image";
  }

  if (typeof resolvedUrl === "string") {
    const normalizedUrl = resolvedUrl.toLowerCase();
    if (VIDEO_EXTENSIONS.some((extension) => normalizedUrl.includes(extension))) {
      return "video";
    }
  }

  return "image";
}

function getMediaIdentity(candidate) {
  if (!isObject(candidate)) {
    return null;
  }

  if (typeof candidate._id === "string" && candidate._id) {
    return `media:${candidate._id}`;
  }

  if (typeof candidate.id === "string" && candidate.id) {
    return `media:${candidate.id}`;
  }

  return null;
}

function getMediaCandidates(input) {
  return Array.isArray(input) ? input : input ? [input] : [];
}

function isSameMedia(first, second) {
  if (isObject(first) && first === second) {
    return true;
  }

  const firstIdentity = getMediaIdentity(first);
  return firstIdentity !== null && firstIdentity === getMediaIdentity(second);
}

/**
 * Exported frontend helper for resolveMediaUrl.
 * @returns {*} Module-specific result.
 */
export function resolveMediaUrl(candidate) {
  if (!isObject(candidate)) {
    throw new Error("Media candidate must be an object with a `url` field");
  }

  if (!candidate.url || typeof candidate.url !== "string") {
    throw new Error("Media candidate must have a non-empty string `url` field");
  }

  return candidate.url;
}

/**
 * Exported frontend helper for normalizeMediaItem.
 * @returns {*} Module-specific result.
 */
export function normalizeMediaItem(candidate, options = {}) {
  const { defaultAlt = "Contenido adjunto", id } = options;

  if (!isObject(candidate)) {
    throw new Error("Media candidate must be an object");
  }

  const url = resolveMediaUrl(candidate);

  if (!id && !candidate.id) {
    throw new Error("Media candidate must have an `id` field");
  }

  const type = inferMediaType(candidate, url);

  return {
    id: id ?? candidate.id,
    url,
    alt: candidate.alt ?? defaultAlt,
    type,
    poster: candidate.poster ?? null,
    aspectRatio: candidate.aspectRatio ?? null,
    objectFit: candidate.objectFit ?? null,
  };
}

/**
 * Exported frontend helper for normalizeMediaCollection.
 * @returns {*} Module-specific result.
 */
export function normalizeMediaCollection(input, options = {}) {
  const { idFactory } = options;
  const mediaItems = Array.isArray(input) ? input : input ? [input] : [];

  return mediaItems
    .map((candidate, index) => {
      const itemOptions = { ...options };
      if (typeof idFactory === "function") {
        itemOptions.id = idFactory(candidate, index);
      }
      // Legacy URL strings are promoted to a media object so the contract can normalize them.
      const normalizedCandidate =
        typeof candidate === "string" ? { url: candidate } : candidate;
      return normalizeMediaItem(normalizedCandidate, itemOptions);
    })
    .filter(Boolean);
}

/**
 * Exported frontend helper for buildInlineMediaItems.
 * @returns {*} Module-specific result.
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

  if (entry.media) {
    const normalizedMainMedia = normalizeMediaItem(entry.media, {
      idFallback: entry.id ? `${entry.id}-media-main` : `${entryId}-media-main`,
      defaultAlt: entry.mediaAlt ?? "Content related to the post",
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
 * Exported frontend helper for buildAggregatedViewerMediaItems.
 * @returns {*} Module-specific result.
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
 * Applies the shared post-detail media contract to a news-shaped entity.
 *
 * @param {Object} entity - News-shaped entity (or a page within one).
 * @returns {Object} Entity with `.media` and `.attachments.media` normalized.
 */
export function applyPostEntityMediaContract(entity) {
  if (!entity || typeof entity !== "object") {
    return entity;
  }

  const idPrefix = entity.id ?? "item";
  const rootCandidates = getMediaCandidates(entity.media);
  const attachmentCandidates = getMediaCandidates(entity.attachments?.media);
  const rootMedia = normalizeMediaCollection(rootCandidates, {
    idFactory: (_, index) =>
      index === 0 ? `${idPrefix}-media-main` : `${idPrefix}-media-${index}`,
    defaultAlt: "Contenido adjunto",
  });
  const attachmentMedia = normalizeMediaCollection(attachmentCandidates, {
    idFactory: (_, index) => `${idPrefix}-attachment-${index}`,
    defaultAlt: "Contenido adjunto",
  }).filter(
    (_, index) =>
      !rootCandidates.some((rootCandidate) =>
        isSameMedia(rootCandidate, attachmentCandidates[index])
      )
  );

  // The legacy root `media` URL repeats an attachment; keep the attachment copy,
  // because it carries type, alt and id.
  const attachmentUrls = new Set(attachmentMedia.map((item) => item.url));
  const uniqueRootMedia = rootMedia.filter((item) => !attachmentUrls.has(item.url));
  const [primary = null, ...rest] = [...uniqueRootMedia, ...attachmentMedia];

  const rawPages = entity.pages ?? entity.newsData?.pages ?? entity.opinionData?.pages ?? [];

  return {
    ...entity,
    media: primary,
    attachments: {
      ...(entity.attachments ?? {}),
      media: rest,
    },
    pages: Array.isArray(rawPages)
      ? rawPages.map((page) => applyPostEntityMediaContract(page))
      : rawPages,
  };
}
