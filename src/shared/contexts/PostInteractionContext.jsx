import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";

const noop = () => {};

const PostInteractionContext = createContext({
  openPostDetail: null,
  openOpinionDetail: null,
  registerInteractionHandlers: () => noop,
});

export function PostInteractionProvider({
  children,
  openPostDetail = null,
  openOpinionDetail = null,
}) {
  const handlersRegistryRef = useRef(new Map());
  const [activeHandlers, setActiveHandlers] = useState({
    openPostDetail: null,
    openOpinionDetail: null,
  });

  const syncActiveHandlers = useCallback(() => {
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

    setActiveHandlers({
      openPostDetail: nextPostHandler,
      openOpinionDetail: nextOpinionHandler,
    });
  }, []);

  const registerInteractionHandlers = useCallback(
    (handlers = {}) => {
      const token = Symbol("post-interaction-handler");
      handlersRegistryRef.current.set(token, handlers);
      syncActiveHandlers();

      return () => {
        handlersRegistryRef.current.delete(token);
        syncActiveHandlers();
      };
    },
    [syncActiveHandlers]
  );

  const handleOpenPostDetail = useCallback(
    (post, options = {}) => {
      if (typeof activeHandlers.openPostDetail === "function") {
        activeHandlers.openPostDetail(post, options);
        return;
      }

      if (typeof openPostDetail === "function") {
        openPostDetail(post, options);
      }
    },
    [activeHandlers, openPostDetail]
  );

  const handleOpenOpinionDetail = useCallback(
    (opinion, options = {}) => {
      if (typeof activeHandlers.openOpinionDetail === "function") {
        activeHandlers.openOpinionDetail(opinion, options);
        return;
      }

      if (typeof openOpinionDetail === "function") {
        openOpinionDetail(opinion, options);
      }
    },
    [activeHandlers, openOpinionDetail]
  );

  const value = useMemo(
    () => ({
      openPostDetail: handleOpenPostDetail,
      openOpinionDetail: handleOpenOpinionDetail,
      registerInteractionHandlers,
    }),
    [handleOpenOpinionDetail, handleOpenPostDetail, registerInteractionHandlers]
  );

  return (
    <PostInteractionContext.Provider value={value}>
      {children}
    </PostInteractionContext.Provider>
  );
}

export function usePostInteraction() {
  return useContext(PostInteractionContext);
}

export default PostInteractionContext;
