import { useCallback, useEffect, useMemo, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { FEED_ITEM_TYPE } from "../../../components/feeds";
import useDetailSelection from "../../../shared/hooks/useDetailSelection";
import { usePostInteraction } from "../../../shared/contexts/PostInteractionContext";
import { createPostComment } from "../data";
import {
  buildFeedMediaViewerPath,
  buildPostPath,
  parseDetailRoute,
} from "../../../app/navigation/config/detailRoutes.config";
import useFeedRouteBridge from "../../../shared/hooks/useFeedRouteBridge";

export default function useHomeInteractions({
  initialSelectedPostId,
  shouldRenderFullLayout,
  posts,
  rememberHomeState,
  latestScrollTopRef,
  scrollContainerRef,
  updatePostInCollection,
}) {
  const navigate = useNavigate();
  const location = useLocation();

  const previousRouteEntityRef = useRef(null);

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

  const mediaRouteBridge = useFeedRouteBridge({
    selectedPostId,
    scrollContainerRef,
    latestScrollTopRef,
  });

  useEffect(() => {
    const detailRoute = parseDetailRoute(`${location.pathname}${location.search ?? ""}`);
    const routeEntityId =
      detailRoute?.type === "post"
        ? `post:${detailRoute.params.postId ?? ""}`
        : location.pathname === "/home"
          ? "home"
          : "outside-home";

    if (previousRouteEntityRef.current === routeEntityId) {
      return;
    }

    previousRouteEntityRef.current = routeEntityId;
    setSelectedPostId(initialSelectedPostId ?? null);
  }, [initialSelectedPostId, location.pathname, location.search, setSelectedPostId]);

  useEffect(() => {
    if (!shouldRenderFullLayout) {
      return undefined;
    }

    return registerInteractionHandlers({
      openPostDetail: (post, options = {}) => {
        if (!post?.id) return;
        const mediaId = options?.mediaId ?? null;
        const basePath = buildPostPath(post.id);
        if (mediaId) mediaRouteBridge.captureRouteBeforeMediaOpen();
        rememberHomeState();
        navigate(mediaId ? buildFeedMediaViewerPath(basePath, mediaId) : basePath);
        openDetail(post.id, options);
      },
    });
  }, [
    navigate,
    openDetail,
    location.pathname,
    location.search,
    registerInteractionHandlers,
    rememberHomeState,
    shouldRenderFullLayout,
    mediaRouteBridge.captureRouteBeforeMediaOpen,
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
    navigate("/home");
    closeDetail();

    requestAnimationFrame(() => {
      const node = scrollContainerRef.current;
      if (node) {
        node.scrollTop = latestScrollTopRef.current ?? 0;
      }
    });
  }, [closeDetail, latestScrollTopRef, navigate, scrollContainerRef]);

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
