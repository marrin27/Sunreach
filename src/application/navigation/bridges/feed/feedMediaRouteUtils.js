import { buildAggregatedViewerMediaItems } from "@/components/feeds/detailPanel/utils/inlineMediaViewer";
import { normalizeMediaCollection } from "@/components/feeds/shared/media/normalizeMediaItem";

/**
 * Builds viewer media items for opinion media arrays.
 *
 * @param {Object} opinion - Opinion entity.
 * @returns {Array<Object>} Normalized media viewer items.
 */
function buildOpinionMediaItems(opinion) {
  return normalizeMediaCollection(opinion?.media ?? [], {
    defaultAlt: "Opinion content",
    idFactory: (_, index) => `${opinion?.id ?? "opinion"}-media-${index}`,
  }).map((mediaItem, index) => ({
    ...mediaItem,
    origin: "news",
    localIndex: index,
  }));
}

/**
 * Builds viewer media items for a feed entity.
 *
 * @param {string} entityType - Feed entity type.
 * @param {Object} entity - Feed entity.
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
 * @param {string} config.entityType - Feed entity type.
 * @param {Object} config.entity - Feed entity.
 * @param {string|number} config.mediaId - Media id to select.
 * @returns {Object} Media items and active index.
 */
export function resolveMediaSelection({ entityType, entity, mediaId }) {
  if (!mediaId) return { mediaItems: [], activeIndex: -1 };

  const mediaItems = buildEntityMediaItems(entityType, entity);
  const isNumericIndex = typeof mediaId === "number" || /^\d+$/.test(String(mediaId));
  const activeIndex = isNumericIndex
    ? Number(mediaId) - 1
    : mediaItems.findIndex((mediaItem) => String(mediaItem.id) === String(mediaId));

  return {
    mediaItems,
    activeIndex: activeIndex >= 0 && activeIndex < mediaItems.length ? activeIndex : -1,
  };
}
