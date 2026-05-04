
import { createContext, useCallback, useContext, useMemo } from "react";

const noop = () => {};

function logFeedInteractionDebug(step, payload) {
  if (process.env.NODE_ENV === "production") return;
  // eslint-disable-next-line no-console
  console.log(`[viewport-debug][feed-interaction] ${step}`, payload);
}

const NewsInteractionContext = createContext({
  openFeedDetail: null,
  openFeedMedia: null,
  closeFeedSelection: null,
  closeFeedDetail: null,
  closeFeedMedia: null,
  openNewsDetail: null,
  openOpinionDetail: null,
});

export function FeedInteractionProvider({
  children,
  openFeedDetail = null,
  openFeedMedia = null,
  closeFeedSelection = null,
  closeFeedDetail = null,
  closeFeedMedia = null,
  openNewsDetail = null,
  openOpinionDetail = null,
}) {
  const handleOpenNewsDetail = useCallback(
    (news, options = {}) => {
      logFeedInteractionDebug("open-news-detail", {
        newsId: news?.id ?? null,
        hasPropHandler: typeof openNewsDetail === "function",
        hasOpenFeedDetail: typeof openFeedDetail === "function",
        options,
      });

      if (typeof openNewsDetail === "function") {
        openNewsDetail(news, options);
      } else if (typeof openFeedDetail === "function") {
        openFeedDetail({ entityType: "news", entity: news, options });
      }
    },
    [openFeedDetail, openNewsDetail]
  );

  const handleOpenOpinionDetail = useCallback(
    (opinion, options = {}) => {
      logFeedInteractionDebug("open-opinion-detail", {
        opinionId: opinion?.id ?? null,
        hasPropHandler: typeof openOpinionDetail === "function",
        hasOpenFeedDetail: typeof openFeedDetail === "function",
        options,
      });

      if (typeof openOpinionDetail === "function") {
        openOpinionDetail(opinion, options);
      } else if (typeof openFeedDetail === "function") {
        openFeedDetail({ entityType: "opinion", entity: opinion, options });
      }
    },
    [openFeedDetail, openOpinionDetail]
  );


  const handleOpenFeedMedia = useCallback((payload = {}) => {
    logFeedInteractionDebug("open-feed-media", {
      hasOpenFeedMedia: typeof openFeedMedia === "function",
      hasOpenFeedDetail: typeof openFeedDetail === "function",
      payload,
    });
    if (typeof openFeedMedia === "function") {
      return openFeedMedia(payload);
    }

    if (typeof openFeedDetail === "function") {
      return openFeedDetail(payload);
    }

    return null;
  }, [openFeedDetail, openFeedMedia]);

  const handleCloseFeedSelection = useCallback((payload = {}) => {
    if (typeof closeFeedSelection === "function") {
      return closeFeedSelection(payload);
    }

    if (typeof closeFeedDetail === "function") {
      return closeFeedDetail(payload);
    }

    if (typeof closeFeedMedia === "function") {
      return closeFeedMedia(payload);
    }

    return null;
  }, [closeFeedDetail, closeFeedMedia, closeFeedSelection]);

  const value = useMemo(
    () => ({
      openFeedDetail,
      openFeedMedia: handleOpenFeedMedia,
      closeFeedSelection: handleCloseFeedSelection,
      closeFeedDetail: handleCloseFeedSelection,
      closeFeedMedia: handleCloseFeedSelection,
      openNewsDetail: handleOpenNewsDetail,
      openOpinionDetail: handleOpenOpinionDetail,
    }),
    [handleCloseFeedSelection, handleOpenFeedMedia, handleOpenOpinionDetail, handleOpenNewsDetail, openFeedDetail]
  );

  return (
    <NewsInteractionContext.Provider value={value}>
      {children}
    </NewsInteractionContext.Provider>
  );
}

export function useFeedInteraction() {
  return useContext(NewsInteractionContext);
}

export default NewsInteractionContext;

