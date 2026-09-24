import { useMemo, useState } from "react";
import { useMediaPlayback } from "@/components/posts/media/context/MediaPlaybackContext";

/**
 * Manages the inline media viewer state for one post item.
 *
 * The hook keeps viewer navigation local to the card while delegating playback
 * persistence to `MediaPlaybackContext`, keyed by the parent news id and media
 * id. Media selection accepts route-style payloads so deep links and local grid
 * clicks can drive the same viewer state.
 *
 * @param {Array<object>} [mediaItems=[]] Ordered media items available to the
 * viewer.
 * @param {string|null} [newsId=null] Parent news id used for playback state.
 * @returns {object} Viewer state, navigation handlers, comment toggle, and
 * playback update helper.
 */
export function useFeedItemMediaViewer(mediaItems = [], newsId = null) {
  const [isMediaViewerOpen, setIsMediaViewerOpen] = useState(false);
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [showViewerComments, setShowViewerComments] = useState(false);
  const { getNewsPlaybackState, updateMediaPlaybackState: updateNewsMediaPlaybackState } =
    useMediaPlayback();

  const mediaPlaybackState = useMemo(() => getNewsPlaybackState(newsId), [getNewsPlaybackState, newsId]);

  const openMediaViewer = (index = 0) => {
    if (!mediaItems.length) return;
    setShowViewerComments(false);
    setActiveMediaIndex(index);
    setIsMediaViewerOpen(true);
  };

  const closeMediaViewer = () => {
    setIsMediaViewerOpen(false);
    setShowViewerComments(false);
  };

  const navigateMedia = (direction) => {
    setActiveMediaIndex((current) => {
      if (!mediaItems.length) return current;
      return (current + direction + mediaItems.length) % mediaItems.length;
    });
  };

  const toggleViewerComments = () => {
    setShowViewerComments((current) => !current);
  };

  const selectViewerMedia = (payload = {}) => {
    if (!mediaItems.length) return;

    const mediaId = payload?.mediaId ?? payload?.id ?? null;
    const mediaUrl = payload?.mediaUrl ?? payload?.url ?? null;
    const explicitMediaIndex = Number.isFinite(payload?.mediaIndex)
      ? payload.mediaIndex
      : Number.isFinite(payload?.localIndex)
        ? payload.localIndex
        : null;

    let nextIndex = -1;

    if (explicitMediaIndex !== null) {
      nextIndex = explicitMediaIndex;
    }

    if (nextIndex < 0 && mediaId) {
      nextIndex = mediaItems.findIndex((item) => item.id === mediaId);
    }

    if (nextIndex < 0 && mediaUrl) {
      nextIndex = mediaItems.findIndex((item) => item.url === mediaUrl);
    }

    if (nextIndex >= 0 && nextIndex < mediaItems.length) {
      setActiveMediaIndex(nextIndex);
    }
  };

  const updateMediaPlaybackState = (mediaId, payload) => {
    if (!mediaId || !newsId) return;
    updateNewsMediaPlaybackState(newsId, mediaId, payload);
  };

  return {
    isMediaViewerOpen,
    activeMediaIndex,
    showViewerComments,
    mediaPlaybackState,
    openMediaViewer,
    closeMediaViewer,
    navigateMedia,
    toggleViewerComments,
    selectViewerMedia,
    updateMediaPlaybackState,
  };
}
