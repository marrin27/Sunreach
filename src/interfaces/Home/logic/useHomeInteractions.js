import { useCallback, useEffect, useMemo, useRef } from "react";
<<<<<<< HEAD
import { useClientLocation } from "../../../platform/next/navigation/clientRouter";
=======
import { useClientLocation } from "../../../app/next/navigation/clientRouter";
>>>>>>> improving_ui

import { FEED_ITEM_TYPE } from "../../../components/feeds";
import useDetailSelection from "../../../shared/hooks/useDetailSelection";
import { useFeedInteraction } from "../../../shared/contexts/FeedInteractionContext";
import {
  getFeedRouteEntityId,
  shouldRestoreFeedScroll,
} from "../../../shared/hooks/feedRouteScrollPolicy";
import { createNewsComment } from "../feature-data";
<<<<<<< HEAD
import { parseDetailRoute } from "../../../platform/next/routing/helpers/feedRouteHelpers";
import openFeedDetailIfAvailable from "../../../platform/next/navigation/openFeedDetailIfAvailable";
=======
import { parseDetailRoute } from "../../../app/next/routing/helpers/feedRouteHelpers";
import openFeedDetailIfAvailable from "../../../app/next/navigation/openFeedDetailIfAvailable";
>>>>>>> improving_ui

export default function useHomeInteractions({
  initialSelectedNewsId,
  initialSelectedOpinionId,
  news,
  rememberHomeState,
  latestScrollTopRef,
  scrollContainerRef,
  updateNewsInCollection,
}) {
  const location = useClientLocation();
  const { closeFeedDetail, openFeedDetail, registerInteractionHandlers } = useFeedInteraction();

  const previousRouteEntityRef = useRef(null);
  const previousRoutePathRef = useRef(null);
  const detailReturnSnapshotRef = useRef(null);

  const initialSelectedId = initialSelectedNewsId ?? initialSelectedOpinionId ?? null;

  const {
    selectedId: selectedNewsId,
    setSelectedId: setSelectedNewsId,
    detailConversationMode,
    openDiscussion,
    closeDetail,
    } = useDetailSelection({ initialSelectedId });

  const selectedFeedEntityType = useMemo(() => {
    if (initialSelectedOpinionId && selectedNewsId === initialSelectedOpinionId) return "opinion";
    if (initialSelectedNewsId && selectedNewsId === initialSelectedNewsId) return "news";
    return "news";
  }, [initialSelectedNewsId, initialSelectedOpinionId, selectedNewsId]);
  
  const selectedFeedEntity = useMemo(
     () => news.find((news) => news.id === selectedNewsId) ?? null,
     [news, selectedNewsId]
   );

  const selectedNews = selectedFeedEntity;

  useEffect(() => {
    const currentPath = `${location.pathname}${location.search ?? ""}`;
    const detailRoute = parseDetailRoute(currentPath);
    const detailEntityId =
      detailRoute?.params?.newsId ??
      detailRoute?.params?.opinionId ??
      null;

    const routeEntityId =
      detailRoute?.type === "news" ||
      detailRoute?.type === "opinion"
        ? `${detailRoute.type}:${detailEntityId ?? ""}`
        : location.pathname.startsWith("/home")
          ? "home"
          : "outside-home";

    const previousEntityId = previousRouteEntityRef.current;

     if (
      previousEntityId === "home" &&
      (detailRoute?.type === "news" ||
        detailRoute?.type === "opinion" ||
        detailRoute?.type === "news")
    ) {
      const previousPath = previousRoutePathRef.current ?? "/home";
      detailReturnSnapshotRef.current = {
        originPath: previousPath,
        originEntityId: getFeedRouteEntityId(previousPath),
        newsId: detailEntityId,
        scrollTop: latestScrollTopRef.current ?? 0,
      };
    }

    previousRoutePathRef.current = currentPath;

    if (previousEntityId === routeEntityId) {
      return;
    }

    previousRouteEntityRef.current = routeEntityId;
    if (
      detailRoute?.type === "news" ||
      detailRoute?.type === "opinion" ||
      detailRoute?.type === "news"
    ) {
      setSelectedNewsId(detailEntityId);
      return;
    }

    if (location.pathname.startsWith("/home")) {
      setSelectedNewsId(initialSelectedId);
    }  
  }, [
    initialSelectedId,
    initialSelectedNewsId,
    initialSelectedOpinionId,
    initialSelectedNewsId,
    latestScrollTopRef,
    location.pathname,
    location.search,
    setSelectedNewsId,
  ]);

  const handleOpenDiscussionShortcut = useCallback(
    (news) => {
      const newsId = news?.id ?? null;
      rememberHomeState();
      if (newsId) {
        openDiscussion(newsId);
      }
    },
    [openDiscussion, rememberHomeState]
  );

  const handleCloseNewsDetail = useCallback(() => {
    const currentPath = `${location.pathname}${location.search ?? ""}`;
    const detailReturnSnapshot = detailReturnSnapshotRef.current;

    const targetPath = closeFeedDetail?.({ detailOrigin: null }) ?? "/home";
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
      expectedNewsId: detailReturnSnapshot.newsId,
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
    closeFeedDetail,
    scrollContainerRef,
  ]);

  const handleDetailNewsUpdate = useCallback(
    (updatedNews) => {
      updateNewsInCollection(updatedNews);
    },
    [updateNewsInCollection]
  );

  useEffect(() => {
    return registerInteractionHandlers?.({
      openNewsDetail: (news, options = {}) => {
        if (!news?.id) return;
        rememberHomeState();
        detailReturnSnapshotRef.current = {
          originPath: `${location.pathname}${location.search ?? ""}`,
          originEntityId: getFeedRouteEntityId(`${location.pathname}${location.search ?? ""}`),
          newsId: news.id,
          scrollTop: latestScrollTopRef.current ?? 0,
        };
        const openedOnRoute = openFeedDetailIfAvailable({
          openFeedDetail,
          entityType: "news",
          entity: news,
          options,
        });
        if (openedOnRoute) return;

        setSelectedNewsId(news.id);
        if (options?.conversationMode === "discursion") {
          openDiscussion(news.id);
        }
      },
      openOpinionDetail: (opinion, options = {}) => {
        if (!opinion?.id) return;
        rememberHomeState();
        detailReturnSnapshotRef.current = {
          originPath: `${location.pathname}${location.search ?? ""}`,
          originEntityId: getFeedRouteEntityId(`${location.pathname}${location.search ?? ""}`),
          newsId: opinion.id,
          scrollTop: latestScrollTopRef.current ?? 0,
        };
        const openedOnRoute = openFeedDetailIfAvailable({
          openFeedDetail,
          entityType: "opinion",
          entity: opinion,
          options,
        });
        if (openedOnRoute) return;

        setSelectedNewsId(opinion.id);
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
    setSelectedNewsId,
  ]);
  
  return {
    selectedNews,
    selectedFeedEntity,
    selectedFeedEntityType,
    detailConversationMode,
    feedItemType: FEED_ITEM_TYPE.news,
    createNewsComment,
    handleOpenDiscussionShortcut,
    handleCloseNewsDetail,
    handleDetailNewsUpdate,
  };
}
