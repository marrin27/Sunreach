import { useCallback, useEffect, useMemo, useRef } from "react";
import { useClientLocation } from "@/application/routing/clientNavigation";

import { FEED_ITEM_TYPE } from "../../../components/feeds";
import useDetailSelection from "../../../hooks/useDetailSelection";
import { useFeedInteraction } from "@/components/feeds/behavior/context/FeedInteractionContext";
import {
  getFeedRouteEntityId,
  shouldRestoreFeedScroll,
} from "../../../application/navigation/bridges/feed/feedRouteScrollPolicy";
import { createNewsComment } from "../feature-data";
import FeedRouteService from "../../../application/navigation/bridges/feed/feedRouteService";
import { createHomeFeedBehaviorContract } from "../adapters/HomeFeedAdapter";

/**
 * Coordinates Home feed-detail selection and route-aware media/detail behavior.
 *
 * The hook bridges Home timeline state with the feed route service, preserving a
 * return snapshot before detail navigation so closing detail views can restore
 * scroll position when the route still matches the captured origin.
 *
 * @param {object} params
 * @param {string|null} params.initialSelectedNewsId Initial selected news id.
 * @param {string|null} params.initialSelectedOpinionId Initial selected opinion
 * id.
 * @param {Array<object>} params.news Current Home feed entities.
 * @param {Function} params.rememberHomeState Home snapshot callback.
 * @param {{ current: number }} params.latestScrollTopRef Latest scroll ref.
 * @param {import("react").RefObject<HTMLElement>} params.scrollContainerRef
 * Scroll container ref.
 * @param {Function} params.updateNewsInCollection News update callback.
 * @returns {object} Selected entity state, behavior contract, and detail
 * handlers.
 */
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
  const { closeFeedDetail, openFeedDetail } = useFeedInteraction();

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
    const detailRoute = FeedRouteService.parseDetailPath(currentPath);
    const detailEntityId =
      detailRoute?.params?.newsId ??
      detailRoute?.params?.opinionId ??
      null;

    // Route identity is coarser than the full URL on purpose. Media subroutes for
    // the same entity should not reset the selected feed item or overwrite origin
    // state while the detail panel is still representing that entity.
    const routeEntityId =
      detailRoute?.type === "news" ||
      detailRoute?.type === "opinion"
        ? `${detailRoute.type}:${detailEntityId ?? ""}`
        : location.pathname.startsWith("/home")
          ? "home"
          : "outside-home";

    const previousEntityId = previousRouteEntityRef.current;

    // Capture the Home scroll snapshot at the moment the route leaves Home. Later
    // close actions validate this origin before restoring, which prevents scroll
    // jumps when the user navigates through unrelated detail routes.
    if (
      previousEntityId === "home" &&
      (detailRoute?.type === "news" ||
        detailRoute?.type === "opinion")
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
      detailRoute?.type === "opinion"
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

    // Direct opens have no captured origin. In that case we only restore the
    // local scroll ref and avoid inventing a route-memory relationship.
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

    // The snapshot belongs to one origin route. If close navigation lands
    // elsewhere, preserving the browser/router result is safer than forcing Home
    // scroll state into the wrong surface.
    if (!canRestore || targetEntityId !== detailReturnSnapshot.originEntityId) {
      return;
    }

    // Wait one frame so the Home scroll container has remounted after route close.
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

  const captureDetailReturnSnapshot = useCallback(
    (entity) => {
      detailReturnSnapshotRef.current = {
        originPath: `${location.pathname}${location.search ?? ""}`,
        originEntityId: getFeedRouteEntityId(`${location.pathname}${location.search ?? ""}`),
        newsId: entity?.id ?? null,
        scrollTop: latestScrollTopRef.current ?? 0,
      };
    },
    [latestScrollTopRef, location.pathname, location.search]
  );

  const homeFeedBehaviorContract = useMemo(
    () =>
      createHomeFeedBehaviorContract({
        entityType: "news",
        openFeedDetail,
        rememberHomeState,
        captureDetailReturnSnapshot,
        setSelectedNewsId,
        openDiscussion,
      }),
    [
      captureDetailReturnSnapshot,
      openDiscussion,
      openFeedDetail,
      rememberHomeState,
      setSelectedNewsId,
    ]
  );

  return {
    selectedNews,
    selectedFeedEntity,
    selectedFeedEntityType,
    detailConversationMode,
    feedItemType: FEED_ITEM_TYPE.news,
    homeFeedBehaviorContract,
    createNewsComment,
    handleOpenDiscussionShortcut,
    handleCloseNewsDetail,
    handleDetailNewsUpdate,
  };
}
