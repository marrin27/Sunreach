import layoutStyles from "../../shared/styles/AppLayout.module.css";
import threeColumnStyles from "../../shared/styles/ThreeColumnLayout.module.css";
import styles from "./Notificaciones.module.css";
import { NavigationSidebar } from "../../components/menus/NavigationSidebar";
import { PostDetailPanel } from "../../components/feeds";
import { notificationsTabs } from "./Notificaciones.data";
import { SidebarActionsProvider } from "../../shared/contexts/SidebarActionsContext";
import { PostProfileProvider } from "../../shared/contexts/PostProfileContext";
import NotificationsTabs from "./parts/NotificationsTabs/NotificationsTabs";
import NotificationsList from "./parts/NotificationsList/NotificationsList";
import NotificationsAside from "./parts/NotificationsAside/NotificationsAside";
import useNotificacionesController from "./logic/useNotificacionesController";

export default function NotificacionesPage() {
  const controller = useNotificacionesController();
  const {
    refs,
    activeTab,
    setActiveTab,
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
        <div className={`${layoutStyles.page} ${styles.notificationsPage}`}>
          <div className={`${layoutStyles.layout} ${styles.notificationsLayout}`}>
            <NavigationSidebar className={layoutStyles.sidebarRail} />

            <div
              ref={refs.contentRegionRef}
              className={`${layoutStyles.contentRegion} ${threeColumnStyles.threeColumnLayout} ${styles.contentArea}`.trim()}
            >
              <div className={threeColumnStyles.threeColumnMain}>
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
                            setActiveTab(tabId);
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
              </div>

              <NotificationsAside
                asideRef={refs.asideRef}
                topExploreTrends={topExploreTrends}
                notificationSources={notificationSources}
                onAsideSearchSubmit={navigation.handleAsideSearchSubmit}
                onNavigate={navigation.handleNavigate}
                onOpenProfile={navigation.handleOpenProfile}
              />
            </div>
          </div>
        </div>
      </PostProfileProvider>
    </SidebarActionsProvider>
  );
}
