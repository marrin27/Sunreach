import { useEffect, useRef, useState } from "react";
import { useClientNavigate } from "@/application/routing/clientNavigation";

import { useAppShell } from "@/application/appShell/context/AppShellContext";
import { useViewStateScope } from "@/application/state/context/ViewStateScopeContext";
import usePersistOnUnmount from "@/hooks/usePersistOnUnmount";
import useRememberState from "@/hooks/useRememberState";
import { useScrollRestore } from "@/hooks/useScrollRestore";
import useParallelAsideScroll from "@/hooks/useParallelAsideScroll";
import useSeenNotifications from "../hooks/useSeenNotifications";
import useNotificationsDerivedData from "./useNotificationsDerivedData";
import useNotificationsDetailActions from "./useNotificationsDetailActions";
import useNotificationsNavigation from "./useNotificationsNavigation";
import useNotificationsTabState from "./useNotificationsTabState";
import { buildNotificationsTabPath } from "@/application/routing/viewPaths";
import { normalizeNotificationsTab } from "../feature-data/notifications.selectors";

function logNotificationsControllerDebug() {}

/**
 * Coordinates Notifications route hydration, tab state, detail routing, and
 * sidebar/application actions.
 *
 * The controller follows the guarded hydration pattern: route state can reset
 * the active tab only when the route identity changes, while user tab changes
 * remain local and stable during intermediate renders. Tab orchestration
 * (selection + memory + route) is delegated to `useNotificationsTabState`.
 *
 * @returns {Object} Refs, tab state, filtered data, navigation handlers, and detail actions.
 */
export default function useNotificationsController() {
  const navigate = useClientNavigate();
  const { onNavigateSection, onLogout, onRequestAddPost, onOpenProfile, onSubmitGlobalSearch } =
    useAppShell();
  const viewStateScope = useViewStateScope();

  const resolvedInitialActiveTab = normalizeNotificationsTab(viewStateScope?.initialActiveTab);
  const resolvedInitialScrollTop = viewStateScope?.initialScrollTop ?? 0;
  const resolvedRememberState = viewStateScope?.onRememberState;
  const routeIdentity = viewStateScope?.routeKey ?? "notifications";
  const routeDetailOrigin = viewStateScope?.detailOrigin ?? null;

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

  const {
    newsById,
    filteredNotifications,
    topExploreTrends,
    notificationSources,
    hasMoreNotifications,
    isLoading,
    isLoadingMore,
    loadMoreNotifications,
    loadError,
  } = useNotificationsDerivedData({ activeTab });

  const { rememberState, didRememberRef } = useScrollRestore({
    scrollContainerRef,
    initialScrollTop: resolvedInitialScrollTop,
    isDetailOpen: false,
  });

  useParallelAsideScroll({ asideRef, scrollContainerRef: contentRegionRef });

  const { seenNotificationIds } = useSeenNotifications({
    scrollContainerRef,
    notifications: filteredNotifications,
    isDetailOpen: false,
  });

  const { remember: rememberSnapshot } = useRememberState({
    rememberState,
    didRememberRef,
    getBasePayload: () => ({
      activeTab,
    }),
  });

  const { handleTabRouteChange } = useNotificationsTabState({
    setActiveTab,
    rememberNotificationsState: rememberSnapshot,
    onTabRouteChange: (tabId) => {
      const targetPath = buildNotificationsTabPath(tabId);
      logNotificationsControllerDebug("tab-route-change", { tabId, targetPath });
      navigate(targetPath);
    },
    onTabChange: setActiveTab,
    activeTab,
  });

  const {
    handleOpenNotification,
    handleNotificationKeyDown,
    handleTabChange,
  } = useNotificationsDetailActions({
    detailOrigin: routeDetailOrigin,
    newsById,
    rememberSnapshot,
    setActiveTab,
  });

  useEffect(() => {
    if (typeof resolvedRememberState !== "function") {
      return;
    }

    const snapshot = {
      activeTab,
    };
    const signature = JSON.stringify(snapshot);

    if (snapshotSignatureRef.current === signature) {
      return;
    }

    snapshotSignatureRef.current = signature;
    resolvedRememberState(snapshot);
  }, [activeTab, resolvedRememberState]);

  usePersistOnUnmount({
    didRememberRef,
    persist: () => {
      if (typeof resolvedRememberState === "function") {
        resolvedRememberState(rememberSnapshot());
      }
    },
  });

  const navigation = useNotificationsNavigation({
    rememberSnapshot,
    didRememberRef,
    onNavigateSection,
    onRequestAddPost,
    onLogout,
    onSubmitGlobalSearch,
    onOpenProfile,
  });

  useEffect(() => {
    logNotificationsControllerDebug("selection-state", {
      routeIdentity,
    });
  }, [routeIdentity]);

  return {
    refs: { scrollContainerRef, contentRegionRef, asideRef },
    activeTab,
    setActiveTab,
    filteredNotifications,
    seenNotificationIds,
    topExploreTrends,
    notificationSources,
    hasMoreNotifications,
    isLoading,
    isLoadingMore,
    loadMoreNotifications,
    loadError,
    navigation,
    detailActions: {
      handleOpenNotification,
      handleNotificationKeyDown,
      handleTabChange,
      handleTabRouteChange,
    },
  };
}