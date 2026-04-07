import { buildAggregatedViewerMediaItems } from "../../components/feeds/detailPanel/utils/inlineMediaViewer";
import { normalizeMediaCollection } from "../../components/feeds/shared/media/normalizeMediaItem";

function normalizeReturnToCandidate(value) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed.startsWith("/")) return null;
  if (trimmed.startsWith("//")) return null;
  if (/^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed)) return null;
  return trimmed;
}

export function resolveMediaReturnPath(returnTo, fallbackPath) {
  return normalizeReturnToCandidate(returnTo) ?? fallbackPath;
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
