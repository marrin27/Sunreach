import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAppShell } from "../../../shared/contexts/AppShellContext";
import { useViewStateScope } from "../../../shared/contexts/ViewStateScopeContext";
import usePersistOnUnmount from "../../../shared/hooks/usePersistOnUnmount";
import useRememberState from "../../../shared/hooks/useRememberState";
import { useScrollRestore } from "../../../shared/hooks/useScrollRestore";
import useParallelAsideScroll from "../../../shared/utils/useParallelAsideScroll";
import useSeenNotifications from "../hooks/useSeenNotifications";
import useNotificacionesDerivedData from "./useNotificacionesDerivedData";
import useNotificacionesDetailActions from "./useNotificacionesDetailActions";
import useNotificacionesNavigation from "./useNotificacionesNavigation";
import { buildNotificacionesTabPath } from "../../../app/router/routeHelpers";

function logNotificationsControllerDebug(step, payload) {
  if (process.env.NODE_ENV === "production") return;
  console.log("[viewport-debug][notifications-controller] " + step, payload);
}

export default function useNotificacionesController() {
  const navigate = useNavigate();
  const { onNavigateSection, onLogout, onRequestAddNews, onOpenProfile, onSubmitGlobalSearch } =
    useAppShell();
  const viewStateScope = useViewStateScope();

  const resolvedInitialActiveTab = viewStateScope?.initialActiveTab ?? "todos";
  const resolvedInitialScrollTop = viewStateScope?.initialScrollTop ?? 0;
  const resolvedRememberState = viewStateScope?.onRememberState;
  const routeIdentity = viewStateScope?.routeKey ?? "notifications";
  const routeDetailOrigin = viewStateScope?.detailOrigin ?? null;
  const routeFeedSelection = viewStateScope?.feedSelection ?? viewStateScope?.selectedFeedEntity ?? null;

  const [activeTab, setActiveTab] = useState(resolvedInitialActiveTab);
  const snapshotSignatureRef = useRef(null);
  const scrollContainerRef = useRef(null);
  const hydratedRouteRef = useRef(null);
  const contentRegionRef = useRef(null);
  const asideRef = useRef(null);


  useEffect(() => {
    if (hydratedRouteRef.current === routeIdentity) {
      return;
    }

    setActiveTab((previousTab) =>
      previousTab === resolvedInitialActiveTab ? previousTab : resolvedInitialActiveTab
    );
    hydratedRouteRef.current = routeIdentity;
  }, [resolvedInitialActiveTab, routeIdentity]);

  const { postsById, filteredNotifications, topExploreTrends, notificationSources } =
    useNotificacionesDerivedData({ activeTab });
  const selectedFeedSelection = useMemo(() => {
    if (!routeFeedSelection?.type || !routeFeedSelection?.id) {
      return null;
    }

    return {
      type: String(routeFeedSelection.type),
      id: String(routeFeedSelection.id),
    };
  }, [routeFeedSelection]);
  const handleTabRouteChange = (tabId) => {
    const targetPath = buildNotificacionesTabPath(tabId);
    logNotificationsControllerDebug("tab-route-change", { tabId, targetPath });
    navigate(targetPath);
  };

  const { rememberState, didRememberRef } = useScrollRestore({
    scrollContainerRef,
    initialScrollTop: resolvedInitialScrollTop,
    isDetailOpen: !!selectedFeedSelection,
  });

  useParallelAsideScroll({ asideRef, scrollContainerRef: contentRegionRef });

  const { seenNotificationIds } = useSeenNotifications({
    scrollContainerRef,
    notifications: filteredNotifications,
    isDetailOpen: !!selectedFeedSelection,
  });

  const { remember: rememberSnapshot } = useRememberState({
    rememberState,
    didRememberRef,
    getBasePayload: () => ({
      activeTab,
      selectedPostId: selectedFeedSelection?.type === "post" ? selectedFeedSelection.id : null,
      selectedOpinionId: selectedFeedSelection?.type === "opinion" ? selectedFeedSelection.id : null,
      selectedNewsId: selectedFeedSelection?.type === "news" ? selectedFeedSelection.id : null,
      feedSelection: selectedFeedSelection,
      selectedFeedEntity: selectedFeedSelection,
    }),
  });

  const {
    selectedPost,
    selectedCommentId,
    handleOpenNotification,
    handleNotificationKeyDown,
    handleCloseDetail,
    handleTabChange,
  } = useNotificacionesDetailActions({
    detailOrigin: routeDetailOrigin,
    postsById,
    rememberSnapshot,
    selectedFeedSelection,
    setActiveTab,
  });

  useEffect(() => {
    if (typeof resolvedRememberState !== "function") {
      return;
    }

    const snapshot = {
      activeTab,
      selectedPostId: selectedFeedSelection?.type === "post" ? selectedFeedSelection.id : null,
      selectedOpinionId: selectedFeedSelection?.type === "opinion" ? selectedFeedSelection.id : null,
      selectedNewsId: selectedFeedSelection?.type === "news" ? selectedFeedSelection.id : null,
      feedSelection: selectedFeedSelection,
      selectedFeedEntity: selectedFeedSelection,
    };
    const signature = JSON.stringify(snapshot);

    if (snapshotSignatureRef.current === signature) {
      return;
    }

    snapshotSignatureRef.current = signature;
    resolvedRememberState(snapshot);
  }, [activeTab, resolvedRememberState, selectedFeedSelection]);

  usePersistOnUnmount({
    didRememberRef,
    persist: () => {
      if (typeof resolvedRememberState === "function") {
        resolvedRememberState(rememberSnapshot());
      }
    },
  });

  const navigation = useNotificacionesNavigation({
    rememberSnapshot,
    didRememberRef,
    onNavigateSection,
    onRequestAddNews,
    onLogout,
    onSubmitGlobalSearch,
    onOpenProfile,
  });

  useEffect(() => {
    logNotificationsControllerDebug("selection-state", {
      routeIdentity,
      routeFeedSelection,
      selectedFeedSelection,
      hasSelectedPost: Boolean(selectedPost),
    });
  }, [routeIdentity, selectedFeedSelection, selectedPost]);

  return {
    refs: { scrollContainerRef, contentRegionRef, asideRef },
    activeTab,
    setActiveTab,
    filteredNotifications,
    selectedPost,
    selectedCommentId,
    seenNotificationIds,
    topExploreTrends,
    notificationSources,
    navigation,
    detailActions: {
      handleOpenNotification,
      handleNotificationKeyDown,
      handleCloseDetail,
      handleTabChange,
      handleTabRouteChange,
    },
  };
}
