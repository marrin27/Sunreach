import { useEffect, useMemo, useRef, useState } from "react";

import layoutStyles from "../../shared/styles/AppLayout.module.css";
import threeColumnStyles from "../../shared/styles/ThreeColumnLayout.module.css";
import styles from "./Notificaciones.module.css";
import { NavigationSidebar } from "../../components/menus/NavigationSidebar";
import { PostDetailPanel } from "../../components/feeds";
import {
  notificationPosts,
  notificationsItems,
  notificationsTabs,
  notificationSources,
} from "./Notificaciones.data";
import { getExploreParaTiTopTrends } from "../../shared/data/explore";
import { getProfileByHandle } from "../../shared/data/profiles";
import useParallelAsideScroll from "../../shared/utils/useParallelAsideScroll";
import { useScrollRestore } from "../../shared/hooks/useScrollRestore";
import useRememberState from "../../shared/hooks/useRememberState";
import useViewNavigationActions from "../../shared/hooks/useViewNavigationActions";
import usePersistOnUnmount from "../../shared/hooks/usePersistOnUnmount";
import { useAppShell } from "../../shared/contexts/AppShellContext";
import { SidebarActionsProvider } from "../../shared/contexts/SidebarActionsContext";
import { PostProfileProvider } from "../../shared/contexts/PostProfileContext";
import { useViewStateScope } from "../../shared/contexts/ViewStateScopeContext";
import useDetailSelection from "../../shared/hooks/useDetailSelection";
import { buildNotifications, buildPostsById, filterNotificationsByTab } from "./Notificaciones.logic";
import useSeenNotifications from "./hooks/useSeenNotifications";
import NotificationsTabs from "./parts/NotificationsTabs/NotificationsTabs";
import NotificationsList from "./parts/NotificationsList/NotificationsList";
import NotificationsAside from "./parts/NotificationsAside/NotificationsAside";

export default function NotificacionesPage() {
  const {
    onNavigateSection,
    onLogout,
    onRequestAddNews,
    onOpenProfile,
    onSubmitGlobalSearch,
  } = useAppShell();
  const viewStateScope = useViewStateScope();
  const resolvedInitialActiveTab = viewStateScope?.initialActiveTab ?? "todos";
  const resolvedInitialScrollTop = viewStateScope?.initialScrollTop ?? 0;
  const resolvedRememberState = viewStateScope?.onRememberState;

  const [activeTab, setActiveTab] = useState(resolvedInitialActiveTab);
  const {
    selectedId: selectedPostId,
    setSelectedId: setSelectedPostId,
    openDetail,
    closeDetail,
  } = useDetailSelection();
  const [selectedCommentId, setSelectedCommentId] = useState(null);

  const scrollContainerRef = useRef(null);
  const contentRegionRef = useRef(null);
  const asideRef = useRef(null);

  const postsById = useMemo(() => buildPostsById(notificationPosts), []);
  const selectedPost = useMemo(() => {
    if (!selectedPostId) {
      return null;
    }

    return postsById.get(String(selectedPostId)) ?? null;
  }, [postsById, selectedPostId]);

  const { rememberState, didRememberRef } = useScrollRestore({
    scrollContainerRef,
    initialScrollTop: resolvedInitialScrollTop,
    isDetailOpen: !!selectedPost,
  });
  const timeReference = useMemo(() => Date.now(), []);
  const topExploreTrends = useMemo(() => getExploreParaTiTopTrends(), []);

  useParallelAsideScroll({ asideRef, scrollContainerRef: contentRegionRef });

  const notifications = useMemo(
    () => buildNotifications(notificationsItems, timeReference),
    [timeReference]
  );
  const filteredNotifications = useMemo(
    () => filterNotificationsByTab(notifications, activeTab),
    [activeTab, notifications]
  );

  const { seenNotificationIds } = useSeenNotifications({
    scrollContainerRef,
    notifications: filteredNotifications,
    isDetailOpen: !!selectedPost,
  });

  const { remember: buildNotificationsSnapshot } = useRememberState({
    rememberState,
    didRememberRef,
    getBasePayload: () => ({ activeTab }),
  });

  useEffect(() => {
    if (typeof resolvedRememberState !== "function") {
      return;
    }

    resolvedRememberState(buildNotificationsSnapshot());
  }, [activeTab, buildNotificationsSnapshot, resolvedRememberState]);

  usePersistOnUnmount({
    didRememberRef,
    persist: () => {
      if (typeof resolvedRememberState === "function") {
        resolvedRememberState(buildNotificationsSnapshot());
      }
    },
  });

  const handleTabChange = (tabId) => {
    if (tabId === activeTab) {
      return;
    }

    setActiveTab(tabId);
    setSelectedPostId(null);
    setSelectedCommentId(null);

    const node = scrollContainerRef.current;
    if (node) {
      const previousBehavior = node.style.scrollBehavior;
      node.style.scrollBehavior = "auto";
      node.scrollTop = 0;
      node.style.scrollBehavior = previousBehavior;
    }
  };

  const {
    handleNavigate,
    handleAddNews,
    handleLogout,
    handleAsideSearchSubmit,
    markRemembered,
  } = useViewNavigationActions({
    rememberState: buildNotificationsSnapshot,
    didRememberRef,
    onNavigateSection,
    onRequestAddNews,
    onLogout,
    onSubmitGlobalSearch,
    originView: "notifications",
    originSection: "Notificaciones",
  });

  const handleOpenProfile = (event, profile) => {
    event?.stopPropagation?.();
    if (!profile) {
      return;
    }

    const resolvedProfile = getProfileByHandle(profile.handle, profile) ?? profile;
    const snapshot = buildNotificationsSnapshot();
    markRemembered();

    onOpenProfile?.(
      {
        id: resolvedProfile.handle ?? resolvedProfile.id ?? resolvedProfile.displayName,
        displayName: resolvedProfile.displayName,
        handle: resolvedProfile.handle,
      },
      {
        originView: "notifications",
        originSection: "Notificaciones",
        stateSnapshot: snapshot,
        originProfileHandle: resolvedProfile.handle,
      }
    );
  };

  const handleOpenNotification = (notification) => {
    if (!notification || notification.type === "foros") {
      return;
    }

    const postId = notification.targetPostId ? String(notification.targetPostId) : null;
    if (!postId || !postsById.has(postId)) {
      return;
    }

    openDetail(postId);
    setSelectedCommentId(notification.targetCommentId ?? null);
  };

  const handleNotificationKeyDown = (event, notification) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handleOpenNotification(notification);
    }
  };

  const handleCloseDetail = () => {
    closeDetail();
    setSelectedCommentId(null);
  };

  return (
    <SidebarActionsProvider
      value={{
        onNavigate: handleNavigate,
        onAddNews: handleAddNews,
        onLogout: handleLogout,
      }}
    >
      <PostProfileProvider onOpenProfile={(profile) => handleOpenProfile(null, profile)}>
        <div className={`${layoutStyles.page} ${styles.notificationsPage}`}>
          <div className={`${layoutStyles.layout} ${styles.notificationsLayout}`}>
            <NavigationSidebar className={layoutStyles.sidebarRail} />

            <div
              ref={contentRegionRef}
              className={`${layoutStyles.contentRegion} ${threeColumnStyles.threeColumnLayout} ${styles.contentArea}`.trim()}
            >
              <div className={threeColumnStyles.threeColumnMain}>
                <section className={styles.notificationsMain} aria-label="Notificaciones">
                  <div className={styles.notificationsScrollArea} ref={scrollContainerRef}>
                    {selectedPost ? (
                      <PostDetailPanel
                        className={styles.notificationsDetailPanel}
                        post={selectedPost}
                        onBack={handleCloseDetail}
                        backButtonAriaLabel="Volver a notificaciones"
                        visibilityRootRef={contentRegionRef}
                        initialConversationMode="comentarios"
                        initialSelectedCommentId={selectedCommentId}
                      />
                    ) : (
                      <>
                        <NotificationsTabs
                          tabs={notificationsTabs}
                          activeTab={activeTab}
                          onTabChange={handleTabChange}
                        />
                        <NotificationsList
                          activeTab={activeTab}
                          notifications={filteredNotifications}
                          seenNotificationIds={seenNotificationIds}
                          onOpenNotification={handleOpenNotification}
                          onOpenProfile={handleOpenProfile}
                          onNotificationKeyDown={handleNotificationKeyDown}
                        />
                      </>
                    )}
                  </div>
                </section>
              </div>

              <NotificationsAside
                asideRef={asideRef}
                topExploreTrends={topExploreTrends}
                notificationSources={notificationSources}
                onAsideSearchSubmit={handleAsideSearchSubmit}
                onNavigate={handleNavigate}
                onOpenProfile={handleOpenProfile}
              />
            </div>
          </div>
        </div>
      </PostProfileProvider>
    </SidebarActionsProvider>
  );
}
