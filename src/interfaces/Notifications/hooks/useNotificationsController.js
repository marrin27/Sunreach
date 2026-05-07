import { useEffect, useMemo, useRef, useState } from "react";
import { useClientNavigate } from "@/application/navigation/clientNavigation";

import { useAppShell } from "@/application/appRouter/shell/context/AppShellContext";
import { useViewStateScope } from "@/application/state/context/ViewStateScopeContext";
import usePersistOnUnmount from "../../../hooks/usePersistOnUnmount";
import useRememberState from "../../../hooks/useRememberState";
import { useScrollRestore } from "../../../hooks/useScrollRestore";
import useParallelAsideScroll from "../../../hooks/useParallelAsideScroll";
import useSeenNotifications from "../hooks/useSeenNotifications";
import useNotificationsDerivedData from "./useNotificationsDerivedData";
import useNotificationsDetailActions from "./useNotificationsDetailActions";
import useNotificationsNavigation from "./useNotificationsNavigation";
import { buildNotificationsTabPath } from "@/application/navigation/viewPaths";
import { normalizeNotificationsTab } from "../feature-data/notifications.selectors";

function logNotificationsControllerDebug() {}

/**
 * Coordinates Notifications route hydration, tab state, detail routing, and
 * sidebar/application actions.
 *
 * The controller follows the guarded hydration pattern: route state can reset
 * the active tab only when the route identity changes, while user tab changes
 * remain local and stable during intermediate renders.
 *
 * @returns {Object} Refs, tab state, filtered data, navigation handlers, and detail actions.
 */
export default function useNotificationsController() {
  const navigate = useClientNavigate();
  const { onNavigateSection, onLogout, onRequestAddNews, onOpenProfile, onSubmitGlobalSearch } =
    useAppShell();
  const viewStateScope = useViewStateScope();

  const resolvedInitialActiveTab = normalizeNotificationsTab(viewStateScope?.initialActiveTab);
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

    // Route state may change during navigation merges. Only rehydrate the local
    // tab when the logical route identity changes, keeping user tab clicks stable.
    setActiveTab((previousTab) =>
      previousTab === resolvedInitialActiveTab ? previousTab : resolvedInitialActiveTab
    );
    hydratedRouteRef.current = routeIdentity;
  }, [resolvedInitialActiveTab, routeIdentity]);

  const { newsById, filteredNotifications, topExploreTrends, notificationSources } =
    useNotificationsDerivedData({ activeTab });
  const selectedFeedSelection = useMemo(() => {
    if (!routeFeedSelection?.type || !routeFeedSelection?.id) {
      return null;
    }

    // Normalize route-provided selection values before passing them into feed
    // detail contracts; route params can arrive as non-string primitives.
    return {
      type: String(routeFeedSelection.type),
      id: String(routeFeedSelection.id),
    };
  }, [routeFeedSelection]);
  const handleTabRouteChange = (tabId) => {
    const targetPath = buildNotificationsTabPath(tabId);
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
      selectedNewsId: selectedFeedSelection?.type === "news" ? selectedFeedSelection.id : null,
      selectedOpinionId: selectedFeedSelection?.type === "opinion" ? selectedFeedSelection.id : null,
      feedSelection: selectedFeedSelection,
      selectedFeedEntity: selectedFeedSelection,
    }),
  });

  const {
    selectedNews,
    selectedCommentId,
    handleOpenNotification,
    handleNotificationKeyDown,
    handleCloseDetail,
    handleTabChange,
  } = useNotificationsDetailActions({
    detailOrigin: routeDetailOrigin,
    newsById,
    rememberSnapshot,
    selectedFeedSelection,
    setActiveTab,
  });

  useEffect(() => {
    if (typeof resolvedRememberState !== "function") {
      return;
    }

    // Keep route memory current while the user stays on the page. The signature
    // avoids recursive remember calls when the parent reuses the same snapshot.
    const snapshot = {
      activeTab,
      selectedNewsId: selectedFeedSelection?.type === "news" ? selectedFeedSelection.id : null,
      selectedOpinionId: selectedFeedSelection?.type === "opinion" ? selectedFeedSelection.id : null,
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
        // Persist the latest scroll/detail snapshot for back navigation even
        // when the page unmounts without an explicit navigation handler firing.
        resolvedRememberState(rememberSnapshot());
      }
    },
  });

  const navigation = useNotificationsNavigation({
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
      hasSelectedNews: Boolean(selectedNews),
    });
  }, [routeIdentity, selectedFeedSelection, selectedNews, routeFeedSelection ]);

  return {
    refs: { scrollContainerRef, contentRegionRef, asideRef },
    activeTab,
    setActiveTab,
    filteredNotifications,
    selectedNews,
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
