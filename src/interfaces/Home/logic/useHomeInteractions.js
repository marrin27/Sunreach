import { useCallback, useEffect, useMemo, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { FEED_ITEM_TYPE } from "../../../components/feeds";
import useDetailSelection from "../../../shared/hooks/useDetailSelection";
import { createPostComment } from "../data";
import { buildPostPath, parseDetailRoute } from "../../../app/navigation/config/detailRoutes.config";

export default function useHomeInteractions({
  initialSelectedPostId,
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
    openDiscussion,
    closeDetail,
  } = useDetailSelection({ initialSelectedId: initialSelectedPostId });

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
