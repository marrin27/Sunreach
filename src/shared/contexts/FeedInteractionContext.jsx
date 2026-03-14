import { createContext, useCallback, useContext, useMemo, useRef } from "react";

const noop = () => {};

const PostInteractionContext = createContext({
  openFeedDetail: null,
  openFeedMedia: null,
  closeFeedSelection: null,
  closeFeedDetail: null,
  closeFeedMedia: null,
  openPostDetail: null,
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
  openPostDetail = null,
  openOpinionDetail = null,
}) {
  const handlersRegistryRef = useRef(new Map());

  const resolveLatestHandlers = useCallback(() => {
    let nextPostHandler = null;
    let nextOpinionHandler = null;

    handlersRegistryRef.current.forEach((handlers) => {
      if (typeof handlers?.openPostDetail === "function") {
        nextPostHandler = handlers.openPostDetail;
      }
      if (typeof handlers?.openOpinionDetail === "function") {
        nextOpinionHandler = handlers.openOpinionDetail;
      }
    });

    return {
      openPostDetail: nextPostHandler,
      openOpinionDetail: nextOpinionHandler,
    };
  }, []);

  const registerInteractionHandlers = useCallback(
    (handlers = {}) => {
      const token = Symbol("post-interaction-handler");
      handlersRegistryRef.current.set(token, handlers);

      return () => {
        handlersRegistryRef.current.delete(token);
      };
    },
    []
  );

  const handleOpenPostDetail = useCallback(
    (post, options = {}) => {
      const activeHandlers = resolveLatestHandlers();

      if (typeof activeHandlers.openPostDetail === "function") {
        activeHandlers.openPostDetail(post, options);
        return;
      }

      if (typeof openPostDetail === "function") {
        openPostDetail(post, options);
      } else if (typeof openFeedDetail === "function") {
        openFeedDetail({ entityType: "news", entity: post, options });
      }
    },
    [openFeedDetail, openPostDetail, resolveLatestHandlers]
  );

  const handleOpenOpinionDetail = useCallback(
    (opinion, options = {}) => {
      const activeHandlers = resolveLatestHandlers();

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
    if (typeof openFeedMedia === "function") {
      openFeedMedia(payload);
      return;
    }

    if (typeof openFeedDetail === "function") {
      openFeedDetail(payload);
    }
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
      openPostDetail: handleOpenPostDetail,
      openOpinionDetail: handleOpenOpinionDetail,
      registerInteractionHandlers,
    }),
    [handleCloseFeedSelection, handleOpenFeedMedia, handleOpenOpinionDetail, handleOpenPostDetail, openFeedDetail, registerInteractionHandlers]
  );

  return (
    <PostInteractionContext.Provider value={value}>
      {children}
    </PostInteractionContext.Provider>
  );
}

export function useFeedInteraction() {
  return useContext(PostInteractionContext);
}

export default PostInteractionContext;
