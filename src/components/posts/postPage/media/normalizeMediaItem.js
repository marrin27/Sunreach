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
 * Resolves the URL field from a media candidate.
 * Requires explicit `url` field - no fallback chains.
 *
 * @param {Object} candidate - Media candidate object (must have `url`).
 * @returns {string} Media URL.
 * @throws {Error} When candidate is not an object or lacks `url`.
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
 * Normalizes one media candidate into the shared post media contract.
 * Requires `url` and `id` on input - no fallback chains.
 *
 * @param {Object} candidate - Media candidate (must have `url` and `id`).
 * @param {Object} [options={}] - Normalization options.
 * @param {string} [options.defaultAlt="Contenido adjunto"] - Fallback alt text when not provided.
 * @param {string} [options.id] - Optional id to override candidate.id.
 * @returns {Object} Normalized media item.
 * @throws {Error} When candidate lacks required `url` or `id`.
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
 * Normalizes one or many media candidates.
 *
 * @param {Array|Object} input - Media candidate or candidates.
 * @param {Object} [options={}] - Normalization options.
 * @param {Function} options.idFactory - Optional id factory by candidate/index.
 * @returns {Array<Object>} Normalized media items.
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
      return normalizeMediaItem(candidate, itemOptions);
    })
    .filter(Boolean);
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