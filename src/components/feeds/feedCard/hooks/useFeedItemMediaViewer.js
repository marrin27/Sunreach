import { useMemo, useState } from "react";
import { useMediaPlayback } from "../../../../shared/contexts/MediaPlaybackContext";

export function useFeedItemMediaViewer(mediaItems = [], postId = null) {
  const [isMediaViewerOpen, setIsMediaViewerOpen] = useState(false);
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [showViewerComments, setShowViewerComments] = useState(false);
  const { getPostPlaybackState, updateMediaPlaybackState: updatePostMediaPlaybackState } =
    useMediaPlayback();

  const mediaPlaybackState = useMemo(() => getPostPlaybackState(postId), [getPostPlaybackState, postId]);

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
    if (!mediaId || !postId) return;
    updatePostMediaPlaybackState(postId, mediaId, payload);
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
