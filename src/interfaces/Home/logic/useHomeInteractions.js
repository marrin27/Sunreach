import { useCallback, useEffect, useMemo } from "react";

import { FEED_ITEM_TYPE } from "../../../components/feeds";
import useDetailSelection from "../../../shared/hooks/useDetailSelection";
import { usePostInteraction } from "../../../shared/contexts/PostInteractionContext";
import { createPostComment } from "../data";

export default function useHomeInteractions({
  initialSelectedPostId,
  shouldRenderFullLayout,
  posts,
  rememberHomeState,
  latestScrollTopRef,
  scrollContainerRef,
  updatePostInCollection,
}) {
  const {
    selectedId: selectedPostId,
    setSelectedId: setSelectedPostId,
    detailConversationMode,
    openDetail,
    openDiscussion,
    closeDetail,
  } = useDetailSelection({ initialSelectedId: initialSelectedPostId });
  const { registerInteractionHandlers } = usePostInteraction();

  const selectedPost = useMemo(
    () => posts.find((post) => post.id === selectedPostId) ?? null,
    [posts, selectedPostId]
  );

  useEffect(() => {
    if (initialSelectedPostId == null) return;
    setSelectedPostId((current) =>
      current == null ? initialSelectedPostId : current
    );
  }, [initialSelectedPostId, setSelectedPostId]);

  useEffect(() => {
    if (!shouldRenderFullLayout) {
      return undefined;
    }

    return registerInteractionHandlers({
      openPostDetail: (post, options = {}) => {
        if (!post?.id) return;
        rememberHomeState();
        openDetail(post.id, options);
      },
    });
  }, [
    openDetail,
    registerInteractionHandlers,
    rememberHomeState,
    shouldRenderFullLayout,
  ]);

  const handleOpenDiscussionShortcut = useCallback(
    (post) => {
      rememberHomeState();
      openDiscussion(post?.id ?? null);
    },
    [openDiscussion, rememberHomeState]
  );

  const handleClosePostDetail = useCallback(() => {
    closeDetail();

    requestAnimationFrame(() => {
      const node = scrollContainerRef.current;
      if (node) {
        node.scrollTop = latestScrollTopRef.current ?? 0;
      }
    });
  }, [closeDetail, latestScrollTopRef, scrollContainerRef]);

  const handleDetailPostUpdate = useCallback(
    (updatedPost) => {
      updatePostInCollection(updatedPost);
    },
    [updatePostInCollection]
  );

  return {
    selectedPost,
    detailConversationMode,
    feedItemType: FEED_ITEM_TYPE.post,
    createPostComment,
    handleOpenDiscussionShortcut,
    handleClosePostDetail,
    handleDetailPostUpdate,
  };
}
