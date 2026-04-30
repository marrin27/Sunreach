import { createContext, useCallback, useContext, useMemo, useState } from "react";

const EMPTY_PLAYBACK_STATE = Object.freeze({ time: 0, isPlaying: false });

const MediaPlaybackContext = createContext({
  getNewsPlaybackState: () => ({}),
  getMediaPlaybackState: () => EMPTY_PLAYBACK_STATE,
  updateMediaPlaybackState: () => {},
});

export function MediaPlaybackProvider({ children }) {
  const [playbackByNews, setPlaybackByNews] = useState({});

  const getNewsPlaybackState = useCallback(
    (newsId) => {
      if (!newsId) return {};
      return playbackByNews[newsId] ?? {};
    },
    [playbackByNews]
  );

  const getMediaPlaybackState = useCallback(
    (newsId, mediaId) => {
      if (!newsId || !mediaId) return EMPTY_PLAYBACK_STATE;
      return playbackByNews[newsId]?.[mediaId] ?? EMPTY_PLAYBACK_STATE;
    },
    [playbackByNews]
  );

  const updateMediaPlaybackState = useCallback((newsId, mediaId, payload = {}) => {
    if (!newsId || !mediaId) return;

    setPlaybackByNews((previous) => {
      const previousNewsState = previous[newsId] ?? {};
      const previousMediaState = previousNewsState[mediaId] ?? EMPTY_PLAYBACK_STATE;

      return {
        ...previous,
        [newsId]: {
          ...previousNewsState,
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
      getNewsPlaybackState,
      getMediaPlaybackState,
      updateMediaPlaybackState,
    }),
    [getMediaPlaybackState, getNewsPlaybackState, updateMediaPlaybackState]
  );

  return <MediaPlaybackContext.Provider value={value}>{children}</MediaPlaybackContext.Provider>;
}

export function useMediaPlayback() {
  return useContext(MediaPlaybackContext);
}
