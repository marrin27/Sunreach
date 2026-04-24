import { useEffect, useMemo, useRef, useState } from "react";
<<<<<<< HEAD
import { useClientNavigate } from "../../../platform/next/navigation/clientRouter";
=======
import { useClientNavigate } from "../../../app/next/navigation/clientRouter";
>>>>>>> improving_ui

import { useAppShell } from "../../../shared/contexts/AppShellContext";
import { useViewStateScope } from "../../../shared/contexts/ViewStateScopeContext";
import usePersistOnUnmount from "../../../shared/hooks/usePersistOnUnmount";
import useRememberState from "../../../shared/hooks/useRememberState";
import { useScrollRestore } from "../../../shared/hooks/useScrollRestore";
import useParallelAsideScroll from "../../../shared/utils/useParallelAsideScroll";
import useSeenNotifications from "../hooks/useSeenNotifications";
import useNotificationsDerivedData from "./useNotificationsDerivedData";
import useNotificationsDetailActions from "./useNotificationsDetailActions";
import useNotificationsNavigation from "./useNotificationsNavigation";
<<<<<<< HEAD
import { buildNotificacionesTabPath } from "../../../platform/next/routing/helpers/viewRouteHelpers";
=======
import { buildNotificacionesTabPath } from "../../../app/next/routing/helpers/viewRouteHelpers";
>>>>>>> improving_ui
import { normalizeNotificationsTab } from "../feature-data/notifications.repository";

function logNotificationsControllerDebug() {}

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
