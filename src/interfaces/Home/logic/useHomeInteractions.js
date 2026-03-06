import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
  const location = useLocation();

  const [selectedMediaId, setSelectedMediaId] = useState(initialSelectedMediaId ?? null);
  const mediaViewerReturnPathRef = useRef(null);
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
        if (mediaId) {
          mediaViewerReturnPathRef.current = `${location.pathname}${location.search ?? ""}`;
        }
        rememberHomeState();
        setSelectedMediaId(mediaId);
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

    const currentPath = `${location.pathname}${location.search ?? ""}`;
    if (!currentPath.includes("?media=")) {
      mediaViewerReturnPathRef.current = currentPath;
    }

    setSelectedMediaId(mediaId);
    navigate(buildFeedMediaViewerPath(buildPostPath(selectedPostId), mediaId));
  }, [location.pathname, location.search, navigate, selectedPostId]);

  const handleMediaViewerRouteClose = useCallback(() => {
    if (!selectedPostId) return;

    const returnPath = mediaViewerReturnPathRef.current;
    mediaViewerReturnPathRef.current = null;

    setSelectedMediaId(null);

    if (returnPath) {
      navigate(returnPath, { replace: true });

      if (returnPath.startsWith("/home")) {
        requestAnimationFrame(() => {
          const node = scrollContainerRef.current;
          if (node) {
            node.scrollTop = latestScrollTopRef.current ?? 0;
          }
        });
      }
      return;
    }

    navigate(buildPostPath(selectedPostId), { replace: true });
  }, [latestScrollTopRef, navigate, scrollContainerRef, selectedPostId]);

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
