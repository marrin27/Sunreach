import styles from "./Notifications.module.css";
import { useMemo } from "react";
import { NavigationSidebar } from "../../components/menus/NavigationSidebar";
import { NewsDetailPanel } from "../../components/feeds";
import { NOTIFICATION_TABS as notificationsTabs } from "../../features/notifications/repositories/notificationRepository";
import { useI18n } from "../../shared/contexts/I18nContext";
import { SidebarActionsProvider } from "../../shared/contexts/SidebarActionsContext";
import { NewsProfileProvider } from "../../shared/contexts/NewsProfileContext";
import AppThreeColumnScreen from "../../shared/layout/AppThreeColumnScreen";
import NotificationsTabs from "./parts/NotificationsTabs/NotificationsTabs";
import NotificationsList from "./parts/NotificationsList/NotificationsList";
import NotificationsAside from "./parts/NotificationsAside/NotificationsAside";
import { useNotificationsController } from "./logic";

export default function NotificacionesPage() {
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
    () => notificationsTabs.map((tab) => ({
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
