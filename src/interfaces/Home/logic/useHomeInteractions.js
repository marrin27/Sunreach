import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { FEED_ITEM_TYPE } from "../../../components/feeds";
import useDetailSelection from "../../../shared/hooks/useDetailSelection";
import { usePostInteraction } from "../../../shared/contexts/PostInteractionContext";
import { createPostComment } from "../data";
import {
  buildFeedMediaViewerPath,
  buildPostPath,
} from "../../../app/navigation/config/detailRoutes.config";

export default function useHomeInteractions({
  initialSelectedPostId,
  initialSelectedMediaId,
  shouldRenderFullLayout,
  posts,
  rememberHomeState,
  latestScrollTopRef,
  scrollContainerRef,
  updatePostInCollection,
}) {
  const navigate = useNavigate();

  const [selectedMediaId, setSelectedMediaId] = useState(initialSelectedMediaId ?? null);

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
    setSelectedPostId(initialSelectedPostId ?? null);
  }, [initialSelectedPostId, setSelectedPostId]);

  useEffect(() => {
    setSelectedMediaId(initialSelectedMediaId ?? null);
  }, [initialSelectedMediaId]);

  useEffect(() => {
    if (!shouldRenderFullLayout) {
      return undefined;
    }

    return registerInteractionHandlers({
      openPostDetail: (post, options = {}) => {
        if (!post?.id) return;
        const mediaId = options?.mediaId ?? null;
        const basePath = buildPostPath(post.id);
        rememberHomeState();
        setSelectedMediaId(mediaId);
        navigate(mediaId ? buildFeedMediaViewerPath(basePath, mediaId) : basePath);
        openDetail(post.id, options);
      },
    });
  }, [
    navigate,
    openDetail,
    registerInteractionHandlers,
    rememberHomeState,
    shouldRenderFullLayout,
  ]);

  const handleOpenDiscussionShortcut = useCallback(
    (post) => {
      const postId = post?.id ?? null;
      rememberHomeState();
      if (postId) {
        navigate(buildPostPath(postId));
      }
      openDiscussion(postId);
    },
    [navigate, openDiscussion, rememberHomeState]
  );

  const handleClosePostDetail = useCallback(() => {
    setSelectedMediaId(null);
    navigate("/home");
    closeDetail();

    requestAnimationFrame(() => {
      const node = scrollContainerRef.current;
      if (node) {
        node.scrollTop = latestScrollTopRef.current ?? 0;
      }
    });
  }, [closeDetail, latestScrollTopRef, navigate, scrollContainerRef]);

  const handleMediaViewerRouteChange = useCallback((mediaId) => {
    if (!selectedPostId || !mediaId) return;
    setSelectedMediaId(mediaId);
    navigate(buildFeedMediaViewerPath(buildPostPath(selectedPostId), mediaId));
  }, [navigate, selectedPostId]);

  const handleMediaViewerRouteClose = useCallback(() => {
    if (!selectedPostId) return;
    setSelectedMediaId(null);
    navigate(buildPostPath(selectedPostId), { replace: true });
  }, [navigate, selectedPostId]);

  const handleDetailPostUpdate = useCallback(
    (updatedPost) => {
      updatePostInCollection(updatedPost);
    },
    [updatePostInCollection]
  );

  return {
    selectedPost,
    detailConversationMode,
    selectedMediaId,
    feedItemType: FEED_ITEM_TYPE.post,
    createPostComment,
    handleOpenDiscussionShortcut,
    handleClosePostDetail,
    handleMediaViewerRouteChange,
    handleMediaViewerRouteClose,
    handleDetailPostUpdate,
  };
}
