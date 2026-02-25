import { createContext, useCallback, useContext, useMemo, useState } from "react";

const EMPTY_PLAYBACK_STATE = Object.freeze({ time: 0, isPlaying: false });

const MediaPlaybackContext = createContext({
  getPostPlaybackState: () => ({}),
  getMediaPlaybackState: () => EMPTY_PLAYBACK_STATE,
  updateMediaPlaybackState: () => {},
});

export function MediaPlaybackProvider({ children }) {
  const [playbackByPost, setPlaybackByPost] = useState({});

  const getPostPlaybackState = useCallback(
    (postId) => {
      if (!postId) return {};
      return playbackByPost[postId] ?? {};
    },
    [playbackByPost]
  );

  const getMediaPlaybackState = useCallback(
    (postId, mediaId) => {
      if (!postId || !mediaId) return EMPTY_PLAYBACK_STATE;
      return playbackByPost[postId]?.[mediaId] ?? EMPTY_PLAYBACK_STATE;
    },
    [playbackByPost]
  );

  const updateMediaPlaybackState = useCallback((postId, mediaId, payload = {}) => {
    if (!postId || !mediaId) return;

    setPlaybackByPost((previous) => {
      const previousPostState = previous[postId] ?? {};
      const previousMediaState = previousPostState[mediaId] ?? EMPTY_PLAYBACK_STATE;

      return {
        ...previous,
        [postId]: {
          ...previousPostState,
          [mediaId]: {
            ...previousMediaState,
            ...payload,
          },
        },
      };
    });
  }, []);

  const value = useMemo(
    () => ({
      getPostPlaybackState,
      getMediaPlaybackState,
      updateMediaPlaybackState,
    }),
    [getMediaPlaybackState, getPostPlaybackState, updateMediaPlaybackState]
  );

  return <MediaPlaybackContext.Provider value={value}>{children}</MediaPlaybackContext.Provider>;
}

export function useMediaPlayback() {
  return useContext(MediaPlaybackContext);
}
