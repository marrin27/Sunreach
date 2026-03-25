import styles from "./HistoryPage.module.css";
import { NavigationSidebar } from "../../components/menus/NavigationSidebar";
import { FEED_ITEM_TYPE, FeedItemList, PostDetailPanel } from "../../components/feeds";
import AsideSearch from "../../components/aside/AsideSearch";
import FeaturedSourcesPanel from "../../components/aside/FeaturedSourcesPanel";
import { TrendPanel } from "../../components/aside/TrendPanel";
import { HISTORY_SOURCES, HISTORY_TABS_DATA } from "../../shared/repositories/historyRepository";
import useParallelAsideScroll from "../../shared/utils/useParallelAsideScroll";
import { SidebarActionsProvider } from "../../shared/contexts/SidebarActionsContext";
import { PostProfileProvider } from "../../shared/contexts/PostProfileContext";
import AppThreeColumnScreen from "../../shared/layout/AppThreeColumnScreen";
import { useHistorialController } from "./historyController";
import { HistoryTabs } from "./parts/HistoryTabs";
import { HistoryPeoplePanel } from "./parts/HistoryPeoplePanel";

export default function HistorialPage() {
  const {
    activeTab,
    activePeople,
    activePosts,
    asideRef,
    contentRegionRef,
    detailConversationMode,
    handleAddNews,
    handleAsideSearchSubmit,
    handleClosePostDetail,
    handleEditPost,
    handleLogout,
    handleNavigate,
    handleOpenDiscussionShortcut,
    handleOpenProfile,
    handleTabChange,
    scrollContainerRef,
    selectedPost,
    topExploreTrends,
  } = useHistorialController();

  useParallelAsideScroll({ asideRef, scrollContainerRef: contentRegionRef });

  return (
    <SidebarActionsProvider
      value={{
        onNavigate: handleNavigate,
        onAddNews: handleAddNews,
        onLogout: handleLogout,
      }}
    >
      <PostProfileProvider onOpenProfile={handleOpenProfile}>
        <AppThreeColumnScreen
          sidebar={<NavigationSidebar />}
          main={
            <section className={styles.historyMain} aria-label="Actividad reciente">
              <div className={styles.historyScrollArea} ref={scrollContainerRef}>
                {selectedPost ? (
                  <PostDetailPanel
                    className={styles.historyDetailPanel}
                    post={selectedPost}
                    onBack={handleClosePostDetail}
                    backButtonAriaLabel="Volver al historial"
                    onEditPost={handleEditPost}
                    visibilityRootRef={contentRegionRef}
                    initialConversationMode={detailConversationMode}
                    autoFocusComposer={detailConversationMode === "discursion"}
                  />
                ) : (
                  <>
                    <HistoryTabs
                      tabs={HISTORY_TABS_DATA}
                      activeTab={activeTab}
                      onTabChange={handleTabChange}
                    />

                    <div className={styles.historyBody}>
                      {activeTab === "posts" ? (
                        <section
                          id="history-panel-posts"
                          aria-label="Historial de publicaciones"
                          role="tabpanel"
                          tabIndex={0}
                        >
                          <FeedItemList
                            type={FEED_ITEM_TYPE.post}
                            items={activePosts}
                            emptyMessage="Todavía no guardaste publicaciones aquí."
                            onOpenDiscussion={handleOpenDiscussionShortcut}
                            onEditPost={handleEditPost}
                          />
                        </section>
                      ) : null}

                      {activeTab === "personas" ? (
                        <section
                          id="history-panel-personas"
                          aria-label="Perfiles seguidos recientemente"
                          role="tabpanel"
                          tabIndex={0}
                        >
                          <HistoryPeoplePanel
                            people={activePeople}
                            onOpenProfile={handleOpenProfile}
                          />
                        </section>
                      ) : null}

                      {activeTab === "directo" ? (
                        <section
                          id="history-panel-directo"
                          aria-label="Historial de directos"
                          role="tabpanel"
                          tabIndex={0}
                        >
                          <p className={styles.emptyState}>
                            Los directos estarán disponibles próximamente en esta sección.
                          </p>
                        </section>
                      ) : null}
                    </div>
                  </>
                )}
              </div>
            </section>
          }
          aside={
            <>
              <AsideSearch className={styles.asideSearch} onSubmit={handleAsideSearchSubmit} />
              <TrendPanel
                title="Tendencias que sigues"
                titleId="history-trends-title"
                items={topExploreTrends}
                onAction={() => handleNavigate("Explorar")}
              />

              <FeaturedSourcesPanel
                title="Fuentes que te mantienen al día"
                titleId="history-featured-sources"
                items={HISTORY_SOURCES}
                headerActionLabel="Gestionar listas"
                headerActionIcon="fa-solid fa-list-check"
                onHeaderAction={() => handleNavigate("Listas")}
                onItemClick={handleOpenProfile}
              />
            </>
          }
          scrollContainerRef={contentRegionRef}
          asideRef={asideRef}
          pageClassName={styles.historyPage}
          layoutClassName={styles.historyLayout}
          contentClassName={styles.contentArea}
          asideClassName={styles.asideRail}
        />
      </PostProfileProvider>
    </SidebarActionsProvider>
  );
}
