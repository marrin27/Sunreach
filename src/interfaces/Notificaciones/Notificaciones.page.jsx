import styles from "./Notificaciones.module.css";
import { NavigationSidebar } from "../../components/menus/NavigationSidebar";
import { PostDetailPanel } from "../../components/feeds";
import { NOTIFICATION_TABS as notificationsTabs } from "../../shared/repositories/notificationRepository";
import { SidebarActionsProvider } from "../../shared/contexts/SidebarActionsContext";
import { PostProfileProvider } from "../../shared/contexts/PostProfileContext";
import AppThreeColumnScreen from "../../shared/layout/AppThreeColumnScreen";
import NotificationsTabs from "./parts/NotificationsTabs/NotificationsTabs";
import NotificationsList from "./parts/NotificationsList/NotificationsList";
import NotificationsAside from "./parts/NotificationsAside/NotificationsAside";
import useNotificacionesController from "./logic/useNotificacionesController";

export default function NotificacionesPage() {
  const controller = useNotificacionesController();
  const {
    refs,
    activeTab,
    filteredNotifications,
    selectedPost,
    selectedCommentId,
    seenNotificationIds,
    topExploreTrends,
    notificationSources,
    navigation,
    detailActions,
  } = controller;

  return (
    <SidebarActionsProvider
      value={{
        onNavigate: navigation.handleNavigate,
        onAddNews: navigation.handleAddNews,
        onLogout: navigation.handleLogout,
      }}
    >
      <PostProfileProvider onOpenProfile={(profile) => navigation.handleOpenProfile(null, profile)}>
        <AppThreeColumnScreen
          sidebar={<NavigationSidebar />}
          main={
            <section className={styles.notificationsMain} aria-label="Notificaciones">
              <div className={styles.notificationsScrollArea} ref={refs.scrollContainerRef}>
                {selectedPost ? (
                  <PostDetailPanel
                    className={styles.notificationsDetailPanel}
                    post={selectedPost}
                    onBack={detailActions.handleCloseDetail}
                    backButtonAriaLabel="Volver a notificaciones"
                    visibilityRootRef={refs.contentRegionRef}
                    initialConversationMode="comentarios"
                    initialSelectedCommentId={selectedCommentId}
                  />
                ) : (
                  <>
                    <NotificationsTabs
                      tabs={notificationsTabs}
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
      </PostProfileProvider>
    </SidebarActionsProvider>
  );
}
