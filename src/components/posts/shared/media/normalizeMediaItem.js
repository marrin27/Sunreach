/**
 * File extensions treated as video when MIME type metadata is absent.
 * @type {Array<string>}
 */
const VIDEO_EXTENSIONS = [".mp4", ".webm", ".mov", ".m4v", ".ogg", ".ogv", ".m3u8"];

/**
 * Checks whether a value is an object-like media descriptor.
 *
 * @param {*} value - Candidate value.
 * @returns {boolean} True for non-null objects.
 */
function isObject(value) {
  return value !== null && typeof value === "object";
}

/**
 * Infers normalized media type from descriptor metadata or URL extension.
 *
 * @param {*} candidate - Raw media candidate.
 * @param {string} resolvedUrl - Resolved media URL.
 * @returns {string} `video` or `image`.
 */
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

/**
 * Resolves the best URL field from a media candidate.
 *
 * @param {string|Object} candidate - Raw media candidate.
 * @returns {string} Media URL or empty string.
 */
export function resolveMediaUrl(candidate) {
  if (typeof candidate === "string") {
    return candidate;
  }

  if (!isObject(candidate)) {
    return "";
  }

  return candidate.url ?? candidate.previewUrl ?? candidate.src ?? candidate.poster ?? "";
}

/**
 * Normalizes one media candidate into the shared post media contract.
 *
 * @param {string|Object} candidate - Raw media candidate.
 * @param {Object} [options={}] - Normalization options.
 * @param {string} options.idFallback - Fallback id when candidate lacks one.
 * @param {string} [options.defaultAlt="Contenido adjunto"] - Fallback alt text.
 * @returns {Object|null} Normalized media item or null without URL.
 */
export function normalizeMediaItem(candidate, options = {}) {
  const { idFallback, defaultAlt = "Contenido adjunto" } = options;
  const url = resolveMediaUrl(candidate);

  if (!url) {
    return null;
  }

  const type = inferMediaType(candidate, url);

  return {
    id: (isObject(candidate) ? candidate.id : null) ?? idFallback,
    url,
    alt: (isObject(candidate) ? candidate.alt : null) ?? defaultAlt,
    type,
    poster: isObject(candidate)
      ? candidate.poster ?? candidate.thumbnail ?? candidate.previewUrl ?? null
      : null,
    aspectRatio: isObject(candidate) ? candidate.aspectRatio ?? null : null,
    objectFit: isObject(candidate) ? candidate.objectFit ?? null : null,
  };
}

/**
 * Normalizes one or many media candidates.
 *
 * @param {Array|string|Object} input - Media candidate or candidates.
 * @param {Object} [options={}] - Normalization options.
 * @param {Function} options.idFactory - Optional id factory by candidate/index.
 * @returns {Array<Object>} Normalized media items.
 */
export function normalizeMediaCollection(input, options = {}) {
  const mediaItems = Array.isArray(input) ? input : input ? [input] : [];

  return mediaItems
    .map((candidate, index) =>
      normalizeMediaItem(candidate, {
        ...options,
        idFallback:
          typeof options.idFactory === "function"
            ? options.idFactory(candidate, index)
            : options.idFallback,
      })
    )
    .filter(Boolean);
}

/**
 * Applies the shared post-detail media contract to a news-shaped entity.
 *
 * `buildInlineMediaItems` (the shared detail-panel media reader) expects
 * `entity.media` to be a single primary item and `entity.attachments.media`
 * to be the remaining items. Raw domain entities rarely arrive in that shape
 * (e.g. news stores a flat array in `.media`), so this normalizes any entity
 * — and, recursively, its `.pages` — into that exact contract once, at the
 * boundary the shared detail panel controls. Adapters never need to handle
 * media shaping themselves.
 *
 * @param {Object} entity - News-shaped entity (or a page within one).
 * @returns {Object} Entity with `.media` and `.attachments.media` normalized.
 */
export function applyPostEntityMediaContract(entity) {
  if (!entity || typeof entity !== "object") {
    return entity;
  }

  const idPrefix = entity.id ?? "item";
  const rootMedia = normalizeMediaCollection(entity.media, {
    idFactory: (_, index) =>
      index === 0 ? `${idPrefix}-media-main` : `${idPrefix}-media-${index}`,
    defaultAlt: "Contenido adjunto",
  });
  const attachmentMedia = normalizeMediaCollection(entity.attachments?.media ?? [], {
    idFactory: (_, index) => `${idPrefix}-attachment-${index}`,
    defaultAlt: "Contenido adjunto",
  });

  const [primary = null, ...attachments] = [...rootMedia, ...attachmentMedia];

  // Pages are a generic post concept shared by news and opinion (see
  // post_mapper.py), but the raw document nests them under
  // newsData.pages / opinionData.pages rather than at entity root. Flatten
  // once here, at the shared boundary, instead of each adapter/hook
  // re-deriving it independently.
  const rawPages = entity.pages ?? entity.newsData?.pages ?? entity.opinionData?.pages ?? [];

  return {
    ...entity,
    media: primary,
    attachments: {
      ...(entity.attachments ?? {}),
      media: attachments,
    },
    pages: Array.isArray(rawPages)
      ? rawPages.map((page) => applyPostEntityMediaContract(page))
      : rawPages,
  };
}

export const normalizePostMediaItem = normalizeMediaItem;
export const normalizePostMediaCollection = normalizeMediaCollection;

// Backward-compatible aliases.
export const applyPostEntityMediaContract = applyPostEntityMediaContract;
export const normalizePostMediaItem = normalizeMediaItem;
export const normalizePostMediaCollection = normalizeMediaCollection;