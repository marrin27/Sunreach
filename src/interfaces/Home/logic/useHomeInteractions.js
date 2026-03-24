import { useCallback, useEffect, useMemo, useRef } from "react";
import { useLocation } from "react-router-dom";

import { FEED_ITEM_TYPE } from "../../../components/feeds";
import useDetailSelection from "../../../shared/hooks/useDetailSelection";
import { useFeedInteraction } from "../../../shared/contexts/FeedInteractionContext";
import {
  getFeedRouteEntityId,
  shouldRestoreFeedScroll,
} from "../../../shared/hooks/feedRouteScrollPolicy";
import { createPostComment } from "../feature-data";
import { parseDetailRoute } from "../../../app/routes/feedRouteHelpers";

export default function useHomeInteractions({
  initialSelectedPostId,
  initialSelectedOpinionId,
  initialSelectedNewsId,
  posts,
  rememberHomeState,
  latestScrollTopRef,
  scrollContainerRef,
  updatePostInCollection,
}) {
  const location = useLocation();
  const { closeFeedDetail, openFeedDetail, registerInteractionHandlers } = useFeedInteraction();

  const previousRouteEntityRef = useRef(null);
  const previousRoutePathRef = useRef(null);
  const detailReturnSnapshotRef = useRef(null);

  const initialSelectedId =
    initialSelectedPostId ?? initialSelectedOpinionId ?? initialSelectedNewsId ?? null;

  const {
    selectedId: selectedPostId,
    setSelectedId: setSelectedPostId,
    detailConversationMode,
    openDiscussion,
    closeDetail,
    } = useDetailSelection({ initialSelectedId });

  const selectedFeedEntityType = useMemo(() => {
    if (initialSelectedOpinionId && selectedPostId === initialSelectedOpinionId) return "opinion";
    if (initialSelectedNewsId && selectedPostId === initialSelectedNewsId) return "news";
    return "post";
  }, [initialSelectedNewsId, initialSelectedOpinionId, selectedPostId]);
  
  const selectedFeedEntity = useMemo(
     () => posts.find((post) => post.id === selectedPostId) ?? null,
     [posts, selectedPostId]
   );

  const selectedPost = selectedFeedEntity;

  useEffect(() => {
    const currentPath = `${location.pathname}${location.search ?? ""}`;
    const detailRoute = parseDetailRoute(currentPath);
    const detailEntityId =
      detailRoute?.params?.postId ??
      detailRoute?.params?.opinionId ??
      detailRoute?.params?.newsId ??
      null;

    const routeEntityId =
      detailRoute?.type === "post" ||
      detailRoute?.type === "opinion" ||
      detailRoute?.type === "news"
        ? `${detailRoute.type}:${detailEntityId ?? ""}`
        : location.pathname === "/home"
          ? "home"
          : "outside-home";

    const previousEntityId = previousRouteEntityRef.current;

     if (
      previousEntityId === "home" &&
      (detailRoute?.type === "post" ||
        detailRoute?.type === "opinion" ||
        detailRoute?.type === "news")
    ) {
      const previousPath = previousRoutePathRef.current ?? "/home";
      detailReturnSnapshotRef.current = {
        originPath: previousPath,
        originEntityId: getFeedRouteEntityId(previousPath),
        postId: detailEntityId,
        scrollTop: latestScrollTopRef.current ?? 0,
      };
    }

    previousRoutePathRef.current = currentPath;

    if (previousEntityId === routeEntityId) {
      return;
    }

    previousRouteEntityRef.current = routeEntityId;
    if (
      detailRoute?.type === "post" ||
      detailRoute?.type === "opinion" ||
      detailRoute?.type === "news"
    ) {
      setSelectedPostId(detailEntityId);
      return;
    }

    if (location.pathname === "/home") {
      setSelectedPostId(initialSelectedId);
    }  
  }, [
    initialSelectedId,
    initialSelectedPostId,
    initialSelectedOpinionId,
    initialSelectedNewsId,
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
        if (typeof openFeedDetail === "function") {
          openFeedDetail({
            entityType: post?.type === "opinion" ? "opinion" : post?.type === "news" ? "news" : "post",
            entity: post,
            options: { conversationMode: "discursion" },
          });
          return;
        }

        openDiscussion(postId);
      }
    },
    [openDiscussion, openFeedDetail, rememberHomeState]
  );

  const handleClosePostDetail = useCallback(() => {
    const currentPath = `${location.pathname}${location.search ?? ""}`;
    const detailReturnSnapshot = detailReturnSnapshotRef.current;

    const targetPath = closeFeedDetail?.({ detailOrigin: location.state?.detailOrigin ?? null }) ?? "/home";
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
        const openedOnRoute = typeof openFeedDetail === "function";
        if (openedOnRoute) {
          openFeedDetail({ entityType: "news", entity: post, options });
          return;
        }

        setSelectedPostId(post.id);
        if (options?.conversationMode === "discursion") {
          openDiscussion(post.id);
        }
      },
      openOpinionDetail: (opinion, options = {}) => {
        if (!opinion?.id) return;
        rememberHomeState();
        detailReturnSnapshotRef.current = {
          originPath: `${location.pathname}${location.search ?? ""}`,
          originEntityId: getFeedRouteEntityId(`${location.pathname}${location.search ?? ""}`),
          postId: opinion.id,
          scrollTop: latestScrollTopRef.current ?? 0,
        };
        const openedOnRoute = typeof openFeedDetail === "function";
        if (openedOnRoute) {
          openFeedDetail({ entityType: "opinion", entity: opinion, options });
          return;
        }

        setSelectedPostId(opinion.id);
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
    selectedFeedEntity,
    selectedFeedEntityType,
    detailConversationMode,
    feedItemType: FEED_ITEM_TYPE.post,
    createPostComment,
    handleOpenDiscussionShortcut,
    handleClosePostDetail,
    handleDetailPostUpdate,
  };
}
