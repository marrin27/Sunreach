import { createContext, useCallback, useContext, useMemo, useRef } from "react";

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
  registerInteractionHandlers: () => noop,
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
  const handlersRegistryRef = useRef(new Map());

  const resolveLatestHandlers = useCallback(() => {
    let nextNewsHandler = null;
    let nextOpinionHandler = null;

    handlersRegistryRef.current.forEach((handlers) => {
      if (typeof handlers?.openNewsDetail === "function") {
        nextNewsHandler = handlers.openNewsDetail;
      }
      if (typeof handlers?.openOpinionDetail === "function") {
        nextOpinionHandler = handlers.openOpinionDetail;
      }
    });

    return {
      openNewsDetail: nextNewsHandler,
      openOpinionDetail: nextOpinionHandler,
    };
  }, []);

  const registerInteractionHandlers = useCallback(
    (handlers = {}) => {
      if (process.env.NODE_ENV !== "production") {
        // Compatibility bridge only. New FeedItemList integrations must pass a
        // feedBehaviorContract so card/media/profile semantics stay local to the
        // rendered feed tree and cannot depend on mount order.
        // eslint-disable-next-line no-console
        console.warn(
          "registerInteractionHandlers is legacy compatibility. Prefer feedBehaviorContract/adapters for feed semantics."
        );
      }
      const token = Symbol("news-interaction-handler");
      handlersRegistryRef.current.set(token, handlers);

      return () => {
        handlersRegistryRef.current.delete(token);
      };
    },
    []
  );

  const handleOpenNewsDetail = useCallback(
    (news, options = {}) => {
      const activeHandlers = resolveLatestHandlers();
      logFeedInteractionDebug("open-news-detail", {
        newsId: news?.id ?? null,
        hasActiveHandler: typeof activeHandlers.openNewsDetail === "function",
        hasPropHandler: typeof openNewsDetail === "function",
        hasOpenFeedDetail: typeof openFeedDetail === "function",
        options,
      });

      if (typeof activeHandlers.openNewsDetail === "function") {
        activeHandlers.openNewsDetail(news, options);
        return;
      }

      if (typeof openNewsDetail === "function") {
        openNewsDetail(news, options);
      } else if (typeof openFeedDetail === "function") {
        openFeedDetail({ entityType: "news", entity: news, options });
      }
    },
    [openFeedDetail, openNewsDetail, resolveLatestHandlers]
  );

  const handleOpenOpinionDetail = useCallback(
    (opinion, options = {}) => {
      const activeHandlers = resolveLatestHandlers();
      logFeedInteractionDebug("open-opinion-detail", {
        opinionId: opinion?.id ?? null,
        hasActiveHandler: typeof activeHandlers.openOpinionDetail === "function",
        hasPropHandler: typeof openOpinionDetail === "function",
        hasOpenFeedDetail: typeof openFeedDetail === "function",
        options,
      });

      if (typeof activeHandlers.openOpinionDetail === "function") {
        activeHandlers.openOpinionDetail(opinion, options);
        return;
      }

      if (typeof openOpinionDetail === "function") {
        openOpinionDetail(opinion, options);
      } else if (typeof openFeedDetail === "function") {
        openFeedDetail({ entityType: "opinion", entity: opinion, options });
      }
    },
    [openFeedDetail, openOpinionDetail, resolveLatestHandlers]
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
      registerInteractionHandlers,
    }),
    [handleCloseFeedSelection, handleOpenFeedMedia, handleOpenOpinionDetail, handleOpenNewsDetail, openFeedDetail, registerInteractionHandlers]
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
