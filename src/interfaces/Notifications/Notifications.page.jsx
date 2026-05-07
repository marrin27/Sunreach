import styles from "./Notifications.module.css";
import { useMemo } from "react";
import { NavigationSidebar } from "../../components/menus/NavigationSidebar";
import { NewsDetailPanel } from "../../components/feeds";
import { useI18n } from "../../contexts/I18nContext";
import { SidebarActionsProvider } from "@/components/menus/NavigationSidebar/context/SidebarActionsContext";
import { NewsProfileProvider } from "@/components/feeds/profileActions/NewsProfileContext";
import AppThreeColumnScreen from "../../layout/AppThreeColumnScreen";
import NotificationsTabs from "./parts/NotificationsTabs/NotificationsTabs";
import NotificationsList from "./parts/NotificationsList/NotificationsList";
import NotificationsAside from "./parts/NotificationsAside/NotificationsAside";
import { useNotificationsController } from "./hooks";
import { NOTIFICATION_TABS } from "./feature-data/notifications.tabs";

/**
 * Notifications interface.
 *
 * The page switches between a notification list and an embedded `NewsDetailPanel`
 * while preserving the same three-column shell. The controller owns route
 * hydration, scroll memory, seen-state, and cross-view navigation.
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
    selectedNews,
    selectedCommentId,
    seenNotificationIds,
    topExploreTrends,
    notificationSources,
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

  return (
    <SidebarActionsProvider
      value={{
        onNavigate: navigation.handleNavigate,
        onAddNews: navigation.handleAddNews,
        onLogout: navigation.handleLogout,
      }}
    >
      <NewsProfileProvider onOpenProfile={(profile) => navigation.handleOpenProfile(null, profile)}>
        <AppThreeColumnScreen
          sidebar={<NavigationSidebar />}
          main={
            <section className={styles.notificationsMain} aria-label={t("notifications.mainSectionLabel", {}, "Notificaciones")}>
              <div className={styles.notificationsScrollArea} ref={refs.scrollContainerRef}>
                {selectedNews ? (
                  // Keep detail in the main Notifications scroll surface so back
                  // navigation can restore the list without swapping layout shells.
                  <NewsDetailPanel
                    className={styles.notificationsDetailPanel}
                    news={selectedNews}
                    onBack={detailActions.handleCloseDetail}
                    backButtonAriaLabel={t("notifications.backToNotifications", {}, "Volver a notificaciones")}
                    visibilityRootRef={refs.contentRegionRef}
                    initialConversationMode="comentarios"
                    initialSelectedCommentId={selectedCommentId}
                  />
                ) : (
                  <>
                    <NotificationsTabs
                      tabs={hydratedNotificationsTabs}
                      activeTab={activeTab}
                      onTabChange={(tabId) => {
                        // The local controller clears transient detail state, then
                        // the route updates so reload/back links preserve the tab.
                        detailActions.handleTabChange({ tabId, activeTab, scrollContainerRef: refs.scrollContainerRef });
                        detailActions.handleTabRouteChange(tabId);
                      }}
                    />
                    <NotificationsList
                      activeTab={activeTab}
                      notifications={filteredNotifications}
                      seenNotificationIds={seenNotificationIds}
                      onOpenNotification={detailActions.handleOpenNotification}
                      onOpenProfile={navigation.handleOpenProfile}
                      onNotificationKeyDown={detailActions.handleNotificationKeyDown}
                    />
                  </>
                )}
              </div>
            </section>
          }
          aside={
            <NotificationsAside
              topExploreTrends={topExploreTrends}
              notificationSources={notificationSources}
              onAsideSearchSubmit={navigation.handleAsideSearchSubmit}
              onNavigate={navigation.handleNavigate}
              onOpenProfile={navigation.handleOpenProfile}
            />
          }
          scrollContainerRef={refs.contentRegionRef}
          asideRef={refs.asideRef}
          pageClassName={styles.notificationsPage}
          layoutClassName={styles.notificationsLayout}
          contentClassName={styles.contentArea}
          asideClassName={styles.asideRail}
        />
      </NewsProfileProvider>
    </SidebarActionsProvider>
  );
}
