import { buildAggregatedViewerMediaItems } from "@/components/feeds/detailPanel/utils/inlineMediaViewer";
import { normalizeMediaCollection } from "@/components/feeds/shared/media/normalizeMediaItem";
import { sanitizeNonMediaReturnPath } from "@/features/feeds/routing/nonMediaReturnPath";
import { logFeedDebug } from "@/features/feeds/routing/feedDebug";

/**
 * Resolves the non-media route to use when closing a media route.
 *
 * @param {Object} config - Media return path config.
 * @param {string} config.nonMediaReturnTo - Candidate non-media return route.
 * @param {string} config.fallbackPath - Fallback detail route.
 * @param {string} [config.entityType="news"] - Feed entity type.
 * @param {string|number|null} [config.entityId=null] - Feed entity id.
 * @param {Object|null} [config.routeContext=null] - Feed route context.
 * @returns {string} Safe non-media return route.
 */
export function resolveMediaReturnPath({
  nonMediaReturnTo,
  fallbackPath,
  entityType = "news",
  entityId = null,
  routeContext = null,
}) {
  const resolvedPath = sanitizeNonMediaReturnPath({
    candidatePath: nonMediaReturnTo,
    fallbackPath,
    entityType,
    entityId,
    routeContext,
  });

  logFeedDebug("media-route-utils", "resolveMediaReturnPath", {
    nonMediaReturnTo,
    fallbackPath,
    entityType,
    entityId,
    routeContext,
    resolvedPath,
  });

  return resolvedPath;
}

/**
 * Builds viewer media items for opinion media arrays.
 *
 * @param {Object} opinion - Opinion entity.
 * @returns {Array<Object>} Normalized media viewer items.
 */
function buildOpinionMediaItems(opinion) {
  return normalizeMediaCollection(opinion?.media ?? [], {
    defaultAlt: "Contenido de la opinión",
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
  const activeIndex = mediaItems.findIndex((mediaItem) => String(mediaItem.id) === String(mediaId));

  return {
    mediaItems,
    activeIndex,
  };
}
