import { buildAggregatedViewerMediaItems } from "../../components/feeds/detailPanel/utils/inlineMediaViewer";
import { normalizeMediaCollection } from "../../components/feeds/shared/media/normalizeMediaItem";
import { sanitizeNonMediaReturnPath } from "../../shared/navigation/nonMediaReturnPath";
import { logFeedDebug } from "../../shared/navigation/feedDebug";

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

export function buildEntityMediaItems(entityType, entity) {
  if (!entity) return [];

  if (entityType === "opinion") {
    return buildOpinionMediaItems(entity);
  }

  return buildAggregatedViewerMediaItems(entity);
}

export function resolveMediaSelection({ entityType, entity, mediaId }) {
  if (!mediaId) return { mediaItems: [], activeIndex: -1 };

  const mediaItems = buildEntityMediaItems(entityType, entity);
  const activeIndex = mediaItems.findIndex((mediaItem) => String(mediaItem.id) === String(mediaId));

  return {
    mediaItems,
    activeIndex,
  };
}
