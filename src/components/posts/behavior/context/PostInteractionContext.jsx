import { createContext, useCallback, useContext, useMemo } from "react";

/**
 * Exported shared constant used by frontend consumers.
 * @type {*}
 */
export const PostInteractionContext = createContext({
  openPostDetail: null,
  openPostMedia: null,
  closePostSelection: null,
  closePostDetail: null,
  closePostMedia: null,
});

/**
 * Provides post detail and media actions to nested post components.
 *
 * The provider accepts generic post handlers. Legacy news/opinion typed
 * openers have been removed; callers use the canonical openPostDetail.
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
}) {
  /**
   * Opens media through the media-specific handler when available, otherwise
   * falls back to the generic detail handler used by routed post surfaces.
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
    }),
    [handleClosePostSelection, handleOpenPostMedia, openPostDetail]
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
