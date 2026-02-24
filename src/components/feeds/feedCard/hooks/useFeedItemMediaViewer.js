import { useState } from "react";

export function useFeedItemMediaViewer(mediaItems = []) {
  const [isMediaViewerOpen, setIsMediaViewerOpen] = useState(false);
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [showViewerComments, setShowViewerComments] = useState(false);
  const [mediaPlaybackState, setMediaPlaybackState] = useState({});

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
    if (!mediaId) return;
    setMediaPlaybackState((previous) => ({
      ...previous,
      [mediaId]: {
        ...(previous[mediaId] || { time: 0, isPlaying: false }),
        ...payload,
      },
    }));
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
