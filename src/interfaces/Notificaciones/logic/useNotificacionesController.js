import { useEffect, useRef, useState } from "react";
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
import { buildNotificacionesTabPath } from "../../../app/navigation/config/detailRoutes.config";

export default function useNotificacionesController() {
  const navigate = useNavigate();
  const { onNavigateSection, onLogout, onRequestAddNews, onOpenProfile, onSubmitGlobalSearch } =
    useAppShell();
  const viewStateScope = useViewStateScope();

  const resolvedInitialActiveTab = viewStateScope?.initialActiveTab ?? "todos";
  const resolvedInitialScrollTop = viewStateScope?.initialScrollTop ?? 0;
  const resolvedRememberState = viewStateScope?.onRememberState;
  const routeIdentity = viewStateScope?.routeKey ?? "notifications";

  const [activeTab, setActiveTab] = useState(resolvedInitialActiveTab);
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
  const {
    selectedPost,
    selectedCommentId,
    handleOpenNotification,
    handleNotificationKeyDown,
    handleCloseDetail,
    handleTabChange,
  } = useNotificacionesDetailActions({ postsById });

  const handleTabRouteChange = (tabId) => {
    navigate(buildNotificacionesTabPath(tabId));
  };

  const { rememberState, didRememberRef } = useScrollRestore({
    scrollContainerRef,
    initialScrollTop: resolvedInitialScrollTop,
    isDetailOpen: !!selectedPost,
  });

  useParallelAsideScroll({ asideRef, scrollContainerRef: contentRegionRef });

  const { seenNotificationIds } = useSeenNotifications({
    scrollContainerRef,
    notifications: filteredNotifications,
    isDetailOpen: !!selectedPost,
  });

  const { remember: rememberSnapshot } = useRememberState({
    rememberState,
    didRememberRef,
    getBasePayload: () => ({ activeTab }),
  });

  useEffect(() => {
    if (typeof resolvedRememberState !== "function") {
      return;
    }

    resolvedRememberState(rememberSnapshot());
  }, [activeTab, rememberSnapshot, resolvedRememberState]);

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
