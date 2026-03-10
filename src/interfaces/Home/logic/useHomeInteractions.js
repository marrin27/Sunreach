import { useCallback, useEffect, useMemo, useRef } from "react";
import { useLocation } from "react-router-dom";

import { FEED_ITEM_TYPE } from "../../../components/feeds";
import useDetailSelection from "../../../shared/hooks/useDetailSelection";
import { usePostInteraction } from "../../../shared/contexts/PostInteractionContext";
import { normalizeDetailOrigin } from "../../../shared/navigation/feedNavigationContract";
import {
  getFeedRouteEntityId,
  shouldRestoreFeedScroll,
} from "../../../shared/hooks/feedRouteScrollPolicy";
import { createPostComment } from "../data";
import { parseDetailRoute } from "../../../app/navigation/core/navigationEngine";

export default function useHomeInteractions({
  initialSelectedPostId,
  posts,
  rememberHomeState,
  latestScrollTopRef,
  scrollContainerRef,
  updatePostInCollection,
}) {
  const location = useLocation();
  const { closeFeedDetail, openFeedDetail, registerInteractionHandlers } = usePostInteraction();

  const previousRouteEntityRef = useRef(null);
  const previousRoutePathRef = useRef(null);
  const detailReturnSnapshotRef = useRef(null);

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
    const currentPath = `${location.pathname}${location.search ?? ""}`;
    const detailRoute = parseDetailRoute(currentPath);
    const routeEntityId =
      detailRoute?.type === "post"
        ? `post:${detailRoute.params.postId ?? ""}`
        : location.pathname === "/home"
          ? "home"
          : "outside-home";

    const previousEntityId = previousRouteEntityRef.current;

    if (previousEntityId === "home" && detailRoute?.type === "post") {
      const previousPath = previousRoutePathRef.current ?? "/home";
      detailReturnSnapshotRef.current = {
        originPath: previousPath,
        originEntityId: getFeedRouteEntityId(previousPath),
        postId: detailRoute.params.postId ?? null,
        scrollTop: latestScrollTopRef.current ?? 0,
      };
    }

    previousRoutePathRef.current = currentPath;

    if (previousEntityId === routeEntityId) {
      return;
    }

    previousRouteEntityRef.current = routeEntityId;
    if (detailRoute?.type === "post") {
      setSelectedPostId(detailRoute.params.postId ?? null);
      return;
    }

    if (location.pathname === "/home") {
      setSelectedPostId(initialSelectedPostId ?? null);
    }  
  }, [
    initialSelectedPostId,
    latestScrollTopRef,
    location.pathname,
    location.search,
    setSelectedPostId,
  ]);

  const handleOpenDiscussionShortcut = useCallback(
    (post) => {
      const postId = post?.id ?? null;
      rememberHomeState();
      if (postId) {
        openFeedDetail?.({
          entityType: "post",
          entity: post,
          options: { conversationMode: "discursion" },
        });
      }
      openDiscussion(postId);
    },
    [openDiscussion, openFeedDetail, rememberHomeState]
  );

  const handleClosePostDetail = useCallback(() => {
    const currentPath = `${location.pathname}${location.search ?? ""}`;
    const detailReturnSnapshot = detailReturnSnapshotRef.current;

    const normalizedDetailOrigin = normalizeDetailOrigin(location.state?.detailOrigin ?? null);
    const targetPath =
      normalizedDetailOrigin?.originPath ??
      detailReturnSnapshot?.originPath ??
      "/home";

    closeFeedDetail?.({ detailOrigin: normalizedDetailOrigin, fallbackPath: targetPath });
       closeDetail();

    if (!detailReturnSnapshot) {
      requestAnimationFrame(() => {
        const node = scrollContainerRef.current;
        if (node) {
          node.scrollTop = latestScrollTopRef.current ?? 0;
        }
      });
      return;
    }

    const canRestore = shouldRestoreFeedScroll({
      fromPath: currentPath,
      toPath: targetPath,
      expectedOriginPath: detailReturnSnapshot.originPath,
      expectedPostId: detailReturnSnapshot.postId,
    });

    const targetEntityId = getFeedRouteEntityId(targetPath);
    if (!canRestore || targetEntityId !== detailReturnSnapshot.originEntityId) {
      return;
    }

    requestAnimationFrame(() => {
      const node = scrollContainerRef.current;
      if (node) {
        node.scrollTop = detailReturnSnapshot.scrollTop ?? latestScrollTopRef.current ?? 0;
      }
    });
  }, [
    closeDetail,
    latestScrollTopRef,
    location.pathname,
    location.search,
    location.state,
    closeFeedDetail,
    scrollContainerRef,
  ]);

  const handleDetailPostUpdate = useCallback(
    (updatedPost) => {
      updatePostInCollection(updatedPost);
    },
    [updatePostInCollection]
  );

  useEffect(() => {
    return registerInteractionHandlers?.({
      openPostDetail: (post, options = {}) => {
        if (!post?.id) return;
        rememberHomeState();
        detailReturnSnapshotRef.current = {
        originPath: `${location.pathname}${location.search ?? ""}`,
        originEntityId: getFeedRouteEntityId(`${location.pathname}${location.search ?? ""}`),
        postId: post.id,
        scrollTop: latestScrollTopRef.current ?? 0,
     };
        openFeedDetail?.({ entityType: "post", entity: post, options });
        setSelectedPostId(post.id);
        if (options?.conversationMode === "discursion") {
          openDiscussion(post.id);
        }
      },
    });
  }, [
    latestScrollTopRef,
    location.pathname,
    location.search,
    openDiscussion,
    openFeedDetail,
    registerInteractionHandlers,
    rememberHomeState,
    setSelectedPostId,
  ]);
  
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
