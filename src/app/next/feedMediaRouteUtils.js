import { buildAggregatedViewerMediaItems } from "../../components/feeds/detailPanel/utils/inlineMediaViewer";
import { normalizeMediaCollection } from "../../components/feeds/shared/media/normalizeMediaItem";
import { resolveSafeReturnPath } from "../../shared/navigation/nextNavigationContract";

function resolveOptionalPath(candidatePath) {
  return resolveSafeReturnPath(candidatePath, "");
}

export function resolveMediaReturnPath({ nonMediaReturnTo, returnTo, fallbackPath }) {
  const nonMediaPath = resolveOptionalPath(nonMediaReturnTo);
  if (nonMediaPath) {
    return nonMediaPath;
  }

  return resolveSafeReturnPath(returnTo, fallbackPath);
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
