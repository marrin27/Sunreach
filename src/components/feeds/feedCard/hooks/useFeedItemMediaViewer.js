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

  const selectViewerMedia = ({ mediaId, mediaUrl } = {}) => {
    if (!mediaItems.length) return;
    let nextIndex = -1;
    if (mediaId) {
      nextIndex = mediaItems.findIndex((item) => item.id === mediaId);
    }
    if (nextIndex < 0 && mediaUrl) {
      nextIndex = mediaItems.findIndex((item) => item.url === mediaUrl);
    }
    if (nextIndex >= 0) {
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
