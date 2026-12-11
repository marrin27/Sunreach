import styles from "./Notifications.module.css";
import { useMemo } from "react";
import { NavigationSidebar } from "@/components/menus/NavigationSidebar";
import { useI18n } from "@/i18n/I18nContext";
import { SidebarActionsProvider } from "@/components/menus/NavigationSidebar/contexts/SidebarActionsContext";
import { useSidebarActionsValue } from "@/hooks/useSidebarActionsValue";
import { PostProfileProvider } from "@/components/posts/contexts/PostProfileContext";
import AppThreeColumnScreen from "@/layout/AppThreeColumnScreen";
import NotificationsTabs from "./parts/NotificationsTabs/NotificationsTabs";
import NotificationsList from "./parts/NotificationsList/NotificationsList";
import NotificationsAside from "./parts/NotificationsAside/NotificationsAside";
import { useNotificationsController } from "./hooks";
import { NOTIFICATION_TABS } from "./feature-data/notifications.tabs";

/**
 * Notifications interface.
 *
 * The page renders a notification list in the shared three-column shell.
 * Detail opens now route with comment deep-link; no embedded NewsDetailPanel.
 *
 * @returns {import("react").ReactElement} Notifications screen.
 */
export default function NotificationsPage() {
  const { t } = useI18n();
  const controller = useNotificationsController();
  const {
    refs,
    activeTab,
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
    detailActions,
  } = controller;

  const hydratedNotificationsTabs = useMemo(
    () => NOTIFICATION_TABS.map((tab) => ({
      ...tab,
      label: t(tab.labelKey, {}, tab.id),
    })),
    [t]
  );

  const notificationsMain = (
    <section className={styles.notificationsMain} aria-label={t("notifications.mainSectionLabel", {}, "Notifications")}>
      <div className={styles.notificationsScrollArea} ref={refs.contentRegionRef ? refs.contentRegionRef : refs.scrollContainerRef}>
        <NotificationsTabs
          tabs={hydratedNotificationsTabs}
          activeTab={activeTab}
          onTabChange={(tabId) => {
            detailActions.handleTabChange({ tabId, activeTab, scrollContainerRef: refs.scrollContainerRef });
            detailActions.handleTabRouteChange(tabId);
          }}
        />
        <NotificationsList
          activeTab={activeTab}
          notifications={filteredNotifications}
          seenNotificationIds={seenNotificationIds}
          hasMoreNotifications={hasMoreNotifications}
          isLoading={isLoading}
          isLoadingMore={isLoadingMore}
          onLoadMore={loadMoreNotifications}
          loadError={loadError}
          onOpenNotification={detailActions.handleOpenNotification}
          onOpenProfile={navigation.handleOpenProfile}
          onNotificationKeyDown={detailActions.handleNotificationKeyDown}
          emptyActionLabel={t("notifications.exploreTopics", {}, "Explore topics")}
          onEmptyAction={() => navigation.handleNavigate?.("Explore")}
        />
      </div>
    </section>
  );

  const notificationsAside = (
    <NotificationsAside
      topExploreTrends={topExploreTrends}
      notificationSources={notificationSources}
      onAsideSearchSubmit={navigation.handleAsideSearchSubmit}
      onNavigate={navigation.handleNavigate}
      onOpenProfile={navigation.handleOpenProfile}
    />
  );

  const sidebarActions = useSidebarActionsValue({
    onNavigate: navigation.handleNavigate,
    onAddPost: navigation.handleAddPost,
    onLogout: navigation.handleLogout,
  });

  return (
    <SidebarActionsProvider value={sidebarActions}>
      <PostProfileProvider onOpenProfile={navigation.handleOpenProfile}>
        <AppThreeColumnScreen
          sidebar={<NavigationSidebar />}
          main={notificationsMain}
          aside={notificationsAside}
          scrollContainerRef={refs.contentRegionRef}
          asideRef={refs.asideRef}
          layoutClassName={styles.notificationsLayout}
          contentClassName={styles.contentArea}
          asideClassName={styles.asideRail}
        />
      </PostProfileProvider>
    </SidebarActionsProvider>
  );
}