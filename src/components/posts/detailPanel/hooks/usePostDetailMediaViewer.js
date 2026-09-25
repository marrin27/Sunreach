import { useCallback, useEffect, useState } from "react";
import { useMediaPlayback } from "@/components/posts/media/context/MediaPlaybackContext";
import useFeedRouteBridge from "@/application/navigation/bridges/post/useFeedRouteBridge";
import {
  buildAggregatedViewerMediaItems,
  buildInlineMediaItems,
  resolveViewerMediaIndex,
} from "../utils/inlineMediaViewer";

/**
 * Owns the inline media viewer state for a post detail panel: opening/closing
 * the viewer, moving between media items, keeping it in sync with the
 * route-driven media id, and persisting per-media playback state.
 *
 * Route synchronization is delegated to `useFeedRouteBridge`, so the viewer
 * mirrors whichever media id the current URL points at (opened from a click,
 * a direct link, or browser back/forward).
 *
 * @param {Object} config - Media viewer config.
 * @param {Object|null} config.currentNews - Current (possibly locally updated) post entity.
 * @param {Object|null} config.resolvedNews - Original resolved post entity, used as a fallback.
 * @param {string} [config.entityType="news"] - Post entity type ("news" or "opinion").
 * @param {boolean} [config.disableInlineMediaViewer=false] - Disables the inline viewer entirely.
 * @param {Function} [config.onMediaSelect] - Optional external handler that takes over media selection.
 * @param {React.RefObject<HTMLElement>} config.scrollContainerRef - Scroll container used by the route bridge.
 * @returns {Object} Inline viewer state, playback state, and its handlers.
 */
export function useFeedDetailMediaViewer({
  currentNews,
  resolvedNews,
  entityType = "news",
  disableInlineMediaViewer = false,
  onMediaSelect,
  scrollContainerRef,
}) {
  const [inlineViewerState, setInlineViewerState] = useState({
    isOpen: false,
    mediaItems: [],
    activeIndex: 0,
    item: null,
    showComments: false,
  });

  const { getNewsPlaybackState, updateMediaPlaybackState: updateNewsMediaPlaybackState } =
    useMediaPlayback();

  const mediaRouteBridge = useFeedRouteBridge({
    selectedNewsId: currentNews?.id ?? resolvedNews?.id ?? null,
    selectedEntityType: entityType,
    scrollContainerRef,
    fallbackDetailPath: null,
    shouldRestoreScroll: (path) => !path.includes("/video/") && !path.includes("/photo/"),
  });
  const effectiveRouteMediaId = mediaRouteBridge.routeMediaId ?? null;

  const buildDetailInlineMediaItems = useCallback(
    (entry, entryIndex = 0) => buildInlineMediaItems(entry, entryIndex),
    []
  );
  const buildDetailAggregatedViewerMediaItems = useCallback(
    (targetNews) => buildAggregatedViewerMediaItems(targetNews),
    []
  );

  const handleInlineMediaSelect = useCallback((payload = {}) => {
    setInlineViewerState((previous) => {
      if (!previous.mediaItems.length) return previous;
      const explicitIndex = Number.isFinite(payload?.mediaIndex)
        ? payload.mediaIndex
        : Number.isFinite(payload?.localIndex)
          ? payload.localIndex
          : null;
      let nextIndex = explicitIndex ?? -1;
      if (nextIndex < 0 && payload?.id) nextIndex = previous.mediaItems.findIndex((m) => m.id === payload.id);
      if (nextIndex < 0 && payload?.url) nextIndex = previous.mediaItems.findIndex((m) => m.url === payload.url);
      if (nextIndex < 0 || nextIndex >= previous.mediaItems.length) return previous;
      const selectedMediaItem = previous.mediaItems[nextIndex];
      if (selectedMediaItem?.id) {
        mediaRouteBridge.handleMediaViewerRouteChange(selectedMediaItem.id);
      }
      return { ...previous, activeIndex: nextIndex };
    });
  }, [mediaRouteBridge]);

  const handleInlineMediaClick = useCallback(
    (targetNews, entryIndex, payload = {}) => {
      if (typeof onMediaSelect === "function") return onMediaSelect(payload);
      const viewerSourceNews = currentNews ?? resolvedNews ?? targetNews;
      const viewerMediaItems = buildDetailAggregatedViewerMediaItems(viewerSourceNews);
      if (!viewerMediaItems.length) return;
      const entryMediaItems = buildDetailInlineMediaItems(targetNews, entryIndex);
      const nextIndex = resolveViewerMediaIndex({ viewerMediaItems, payload, entryMediaItems });
      const selectedMediaItem = viewerMediaItems[nextIndex] ?? null;
      if (selectedMediaItem?.id) {
        mediaRouteBridge.handleMediaViewerRouteChange(selectedMediaItem.id);
      }
      setInlineViewerState(() => ({
        isOpen: true,
        mediaItems: viewerMediaItems,
        activeIndex: nextIndex,
        item: viewerSourceNews ?? null,
        showComments: false,
      }));
    },
    [buildDetailAggregatedViewerMediaItems, buildDetailInlineMediaItems, currentNews, mediaRouteBridge, onMediaSelect, resolvedNews]
  );

  const handleInlineViewerClose = useCallback(() => {
    mediaRouteBridge.handleMediaViewerRouteClose();
    setInlineViewerState((previous) => ({ ...previous, isOpen: false, showComments: false }));
  }, [mediaRouteBridge]);

  const handleInlineViewerNext = useCallback(() => {
    setInlineViewerState((previous) => {
      if (!previous.mediaItems.length) return previous;
      const nextIndex = (previous.activeIndex + 1) % previous.mediaItems.length;
      const selectedMediaItem = previous.mediaItems[nextIndex];
      if (selectedMediaItem?.id) {
        mediaRouteBridge.handleMediaViewerRouteChange(selectedMediaItem.id);
      }
      return { ...previous, activeIndex: nextIndex };
    });
  }, [mediaRouteBridge]);

  const handleInlineViewerPrevious = useCallback(() => {
    setInlineViewerState((previous) => {
      if (!previous.mediaItems.length) return previous;
      const nextIndex = (previous.activeIndex - 1 + previous.mediaItems.length) % previous.mediaItems.length;
      const selectedMediaItem = previous.mediaItems[nextIndex];
      if (selectedMediaItem?.id) {
        mediaRouteBridge.handleMediaViewerRouteChange(selectedMediaItem.id);
      }
      return { ...previous, activeIndex: nextIndex };
    });
  }, [mediaRouteBridge]);

  const updateInlineViewerMediaPlaybackState = useCallback(
    (mediaId, payload = {}) => {
      const newsId = currentNews?.id ?? resolvedNews?.id;
      if (!mediaId || !newsId) return;
      updateNewsMediaPlaybackState(newsId, mediaId, payload);
    },
    [currentNews?.id, resolvedNews?.id, updateNewsMediaPlaybackState]
  );

  useEffect(() => {
    if (disableInlineMediaViewer || !effectiveRouteMediaId) {
      setInlineViewerState((previous) =>
        previous.isOpen ? { ...previous, isOpen: false, showComments: false } : previous
      );
      return;
    }

    const viewerSourceNews = currentNews ?? resolvedNews;
    const viewerMediaItems = buildDetailAggregatedViewerMediaItems(viewerSourceNews);
    if (!viewerMediaItems.length) return;

    const matchedIndex = Number.isFinite(effectiveRouteMediaId)
        ? Number(effectiveRouteMediaId) - 1
        : /^\d+$/.test(String(effectiveRouteMediaId))
          ? Number(effectiveRouteMediaId) - 1
          : viewerMediaItems.findIndex((item) => String(item.id) === String(effectiveRouteMediaId));
    if (matchedIndex < 0 || matchedIndex >= viewerMediaItems.length) return;

    setInlineViewerState((previous) => {
      const hasSameItems =
        previous.mediaItems.length === viewerMediaItems.length &&
        previous.mediaItems.every((mediaItem, index) => mediaItem.id === viewerMediaItems[index]?.id);
      if (
        previous.isOpen &&
        hasSameItems &&
        previous.activeIndex === matchedIndex &&
        previous.item?.id === (viewerSourceNews?.id ?? null)
      ) {
        return previous;
      }

      return {
        isOpen: true,
        mediaItems: viewerMediaItems,
        activeIndex: matchedIndex,
        item: viewerSourceNews ?? null,
        showComments: previous.showComments ?? false,
      };
    });
  }, [buildDetailAggregatedViewerMediaItems, currentNews, disableInlineMediaViewer, effectiveRouteMediaId, resolvedNews]);

  const mediaPlaybackState = getNewsPlaybackState(currentNews?.id ?? resolvedNews?.id);

  return {
    inlineViewerState,
    setInlineViewerState,
    mediaPlaybackState,
    buildDetailInlineMediaItems,
    handleInlineMediaSelect,
    handleInlineMediaClick,
    handleInlineViewerClose,
    handleInlineViewerNext,
    handleInlineViewerPrevious,
    updateInlineViewerMediaPlaybackState,
  };
}

export default useFeedDetailMediaViewer;