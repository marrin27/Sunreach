import { buildAggregatedViewerMediaItems } from "./media/mediaNormalizers";
import { normalizeMediaCollection } from "./media/mediaNormalizers";
import { translateStatic } from "@/i18n/translation";

/**
 * Builds viewer media items for opinion media arrays.
 *
 * @param {Object} opinion - Opinion entity.
 * @returns {Array<Object>} Normalized media viewer items.
 */
function buildOpinionMediaItems(opinion) {
  return normalizeMediaCollection(opinion?.media ?? [], {
    defaultAlt: translateStatic("media.opinionAlt", {}, "Opinion content"),
    idFactory: (_, index) => `${opinion?.id ?? "opinion"}-media-${index}`,
  }).map((mediaItem, index) => ({
    ...mediaItem,
    origin: "opinion",
    localIndex: index,
  }));
}

/**
 * Builds viewer media items for a post entity.
 *
 * @param {string} entityType - Post entity type.
 * @param {Object} entity - Post entity.
 * @returns {Array<Object>} Normalized media viewer items.
 */
export function buildEntityMediaItems(entityType, entity) {
  if (!entity) return [];

  if (entityType === "opinion") {
    return buildOpinionMediaItems(entity);
  }

  return buildAggregatedViewerMediaItems(entity);
}

/**
 * Resolves the active media selection from entity media.
 *
 * @param {Object} config - Media selection config.
 * @param {string} config.entityType - Post entity type.
 * @param {Object} config.entity - Post entity.
 * @param {string|number} config.mediaId - Media id to select.
 * @returns {Object} Media items and active index.
 */
export function resolveMediaSelection({ entityType, entity, mediaId }) {
  if (!mediaId && mediaId !== 0) return { mediaItems: [], activeIndex: -1 };

  const mediaItems = buildEntityMediaItems(entityType, entity);
  if (!Array.isArray(mediaItems) || mediaItems.length === 0) {
    return { mediaItems: [], activeIndex: -1 };
  }

  const mediaIdString = String(mediaId);
  // Prefer matching by actual id first
  const byIdIndex = mediaItems.findIndex((mediaItem) => String(mediaItem?.id) === mediaIdString);
  if (byIdIndex >= 0) {
    return {
      mediaItems,
      activeIndex: byIdIndex,
    };
  }

  // Cards use a post-scoped positional ID; route data can rebuild the same
  // media with its source ID instead.
  const postId = entity?.id ?? entity?.publicId;
  const cardMediaPrefix = postId ? `${postId}-media-` : null;
  if (cardMediaPrefix && mediaIdString.startsWith(cardMediaPrefix)) {
    const cardMediaIndex = Number(mediaIdString.slice(cardMediaPrefix.length));
    if (Number.isInteger(cardMediaIndex) && cardMediaIndex >= 0 && cardMediaIndex < mediaItems.length) {
      return {
        mediaItems,
        activeIndex: cardMediaIndex,
      };
    }
  }

  const isNumericIndex = typeof mediaId === "number" || /^\d+$/.test(mediaIdString);
  if (isNumericIndex) {
    const index = Number(mediaId) - 1;
    return {
      mediaItems,
      activeIndex: index >= 0 && index < mediaItems.length ? index : -1,
    };
  }

  return {
    mediaItems,
    activeIndex: -1,
  };
}
