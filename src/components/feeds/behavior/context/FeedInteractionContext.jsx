
import { createContext, useCallback, useContext, useMemo } from "react";

const noop = () => {};

function logFeedInteractionDebug(step, payload) {
  if (process.env.NODE_ENV === "production") return;
  // eslint-disable-next-line no-console
  console.log(`[viewport-debug][feed-interaction] ${step}`, payload);
}

const FeedInteractionContext = createContext({
  openFeedDetail: null,
  openFeedMedia: null,
  closeFeedSelection: null,
  closeFeedDetail: null,
  closeFeedMedia: null,
  openNewsDetail: null,
  openOpinionDetail: null,
});

/**
 * Provides feed detail and media actions to nested feed components.
 *
 * The provider accepts both generic feed handlers and legacy news/opinion
 * handlers, then normalizes them into one context contract. This keeps shared
 * feed cards decoupled from the route shell or feature surface that owns detail
 * navigation.
 *
 * @param {Object} props
 * @returns {JSX.Element}
 */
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


  /**
   * Opens media through the media-specific handler when available, otherwise
   * falls back to the generic detail handler used by routed feed surfaces.
   */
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

  /**
   * Closes whichever feed selection layer the current surface owns.
   *
   * Different routes expose detail and media closing separately; cards only
   * need one close operation, so this tries the available handlers in order.
   */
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
    <FeedInteractionContext.Provider value={value}>
      {children}
    </FeedInteractionContext.Provider>
  );
}

/**
 * Reads the current feed interaction contract.
 *
 * @returns {Object} Feed detail/media actions.
 */
export function useFeedInteraction() {
  return useContext(FeedInteractionContext);
}

export default FeedInteractionContext;

