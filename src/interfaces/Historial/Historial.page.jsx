import layoutStyles from "../../shared/styles/AppLayout.module.css";
import threeColumnStyles from "../../shared/styles/ThreeColumnLayout.module.css";
import styles from "./Historial.module.css";
import { NavigationSidebar } from "../../components/menus/NavigationSidebar";
import { FEED_ITEM_TYPE, FeedItemList, PostDetailPanel } from "../../components/feeds";
import AsideSearch from "../../components/aside/AsideSearch";
import FeaturedSourcesPanel from "../../components/aside/FeaturedSourcesPanel";
import { TrendPanel } from "../../components/aside/TrendPanel";
import { historySources, historyTabs } from "./Historial.data";
import useParallelAsideScroll from "../../shared/utils/useParallelAsideScroll";
import { SidebarActionsProvider } from "../../shared/contexts/SidebarActionsContext";
import { PostProfileProvider } from "../../shared/contexts/PostProfileContext";
import { useHistorialController } from "./Historial.logic";
import { HistoryTabs } from "./parts/HistoryTabs";
import { HistoryPeoplePanel } from "./parts/HistoryPeoplePanel";
import { NAVIGATION_DESTINATIONS } from "../../app/navigation/adapters/destinationAdapter";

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
        <div className={`${layoutStyles.page} ${styles.historyPage}`}>
          <div className={`${layoutStyles.layout} ${styles.historyLayout}`}>
            <NavigationSidebar className={layoutStyles.sidebarRail} />

            <div
              ref={contentRegionRef}
              className={`${layoutStyles.contentRegion} ${threeColumnStyles.threeColumnLayout} ${styles.contentArea}`.trim()}
            >
              <div className={threeColumnStyles.threeColumnMain}>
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
                          tabs={historyTabs}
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
              </div>

              <aside
                ref={asideRef}
                className={`${threeColumnStyles.threeColumnAside} ${styles.asideRail}`.trim()}
                aria-label="Panel de contexto"
              >
                <div className={threeColumnStyles.threeColumnAsideInner} data-aside-inner>
                  <AsideSearch className={styles.asideSearch} onSubmit={handleAsideSearchSubmit} />
                  <TrendPanel
                    title="Tendencias que sigues"
                    titleId="history-trends-title"
                    items={topExploreTrends}
                    onAction={() => handleNavigate(NAVIGATION_DESTINATIONS.EXPLORAR)}
                  />

                  <FeaturedSourcesPanel
                    title="Fuentes que te mantienen al día"
                    titleId="history-featured-sources"
                    items={historySources}
                    headerActionLabel="Gestionar listas"
                    headerActionIcon="fa-solid fa-list-check"
                    onHeaderAction={() => handleNavigate(NAVIGATION_DESTINATIONS.LISTAS)}
                    onItemClick={handleOpenProfile}
                  />
                </div>
              </aside>
            </div>
          </div>
        </div>
      </PostProfileProvider>
    </SidebarActionsProvider>
  );
}
