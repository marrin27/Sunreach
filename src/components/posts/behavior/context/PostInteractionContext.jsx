import { createContext, useCallback, useContext, useMemo } from "react";

export const PostInteractionContext = createContext({
  openPostDetail: null,
  openPostMedia: null,
  closePostSelection: null,
  closePostDetail: null,
  closePostMedia: null,
  openNewsDetail: null,
  openOpinionDetail: null,
});

/**
 * Provides post detail and media actions to nested post components.
 *
 * The provider accepts both generic post handlers and legacy news/opinion
 * handlers, then normalizes them into one context contract. This keeps shared
 * post cards decoupled from the route shell or feature surface that owns detail
 * navigation.
 *
 * @param {Object} props
 * @returns {JSX.Element}
 */
export function PostInteractionProvider({
  children,
  openPostDetail = null,
  openPostMedia = null,
  closePostSelection = null,
  closePostDetail = null,
  closePostMedia = null,
  openNewsDetail = null,
  openOpinionDetail = null,
}) {
  const handleOpenNewsDetail = useCallback(
    (news, options = {}) => {
      if (typeof openNewsDetail === "function") {
        openNewsDetail(news, options);
      } else if (typeof openPostDetail === "function") {
        openPostDetail({ entityType: "news", entity: news, options });
      }
    },
    [openPostDetail, openNewsDetail]
  );

  const handleOpenOpinionDetail = useCallback(
    (opinion, options = {}) => {
      if (typeof openOpinionDetail === "function") {
        openOpinionDetail(opinion, options);
      } else if (typeof openPostDetail === "function") {
        openPostDetail({ entityType: "opinion", entity: opinion, options });
      }
    },
    [openPostDetail, openOpinionDetail]
  );

  /**
   * Opens media through the media-specific handler when available, otherwise
   * falls back to the generic detail handler used by routed post surfaces.
   *
   * The fallback normalizes the raw payload into the structured detail contract
   * (`{ entityType, entity, options }`) so the route can resolve the entity —
   * passing the payload through unchanged would break lookup and surface a
   * "not found" for media items opened without a dedicated media handler.
   */
  const handleOpenPostMedia = useCallback((payload = {}) => {
    if (typeof openPostMedia === "function") {
      return openPostMedia(payload);
    }

    if (typeof openPostDetail === "function") {
      return openPostDetail({
        entityType: payload.entityType ?? "news",
        entity: payload.entity,
        options: payload.options ?? {},
      });
    }

    return null;
  }, [openPostDetail, openPostMedia]);

  /**
   * Closes whichever post selection layer the current surface owns.
   *
   * Different routes expose detail and media closing separately; cards only
   * need one close operation, so this tries the available handlers in order.
   */
  const handleClosePostSelection = useCallback((payload = {}) => {
    if (typeof closePostSelection === "function") {
      return closePostSelection(payload);
    }

    if (typeof closePostDetail === "function") {
      return closePostDetail(payload);
    }

    if (typeof closePostMedia === "function") {
      return closePostMedia(payload);
    }

    return null;
  }, [closePostDetail, closePostMedia, closePostSelection]);

  const value = useMemo(
    () => ({
      openPostDetail,
      openPostMedia: handleOpenPostMedia,
      closePostSelection: handleClosePostSelection,
      closePostDetail: handleClosePostSelection,
      closePostMedia: handleClosePostSelection,
      openNewsDetail: handleOpenNewsDetail,
      openOpinionDetail: handleOpenOpinionDetail,
    }),
    [handleClosePostSelection, handleOpenPostMedia, handleOpenOpinionDetail, handleOpenNewsDetail, openPostDetail]
  );

  return (
    <PostInteractionContext.Provider value={value}>
      {children}
    </PostInteractionContext.Provider>
  );
}

/**
 * Reads the current post interaction contract.
 *
 * @returns {Object} Post detail/media actions.
 */
export function usePostInteraction() {
  return useContext(PostInteractionContext);
}

export default PostInteractionContext;