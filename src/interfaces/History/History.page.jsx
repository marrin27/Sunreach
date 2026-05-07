import styles from "./History.module.css";
import { useMemo } from "react";
import { NavigationSidebar } from "../../components/menus/NavigationSidebar";
import { FEED_ITEM_TYPE, FeedItemList, NewsDetailPanel } from "../../components/feeds";
import AsideSearch from "../../components/aside/AsideSearch";
import FeaturedSourcesPanel from "../../components/aside/FeaturedSourcesPanel";
import { TrendPanel } from "../../components/aside/TrendPanel";
import { HISTORY_SOURCES } from "../../features/history/repositories/historyRepository";
import useParallelAsideScroll from "../../hooks/useParallelAsideScroll";
import { SidebarActionsProvider } from "@/components/menus/NavigationSidebar/context/SidebarActionsContext";
import { NewsProfileProvider } from "@/components/feeds/profileActions/NewsProfileContext";
import { useI18n } from "../../contexts/I18nContext";
import AppThreeColumnScreen from "../../layout/AppThreeColumnScreen";
import useHistoryController from "./hooks/useHistoryController";
import { HISTORY_TABS } from "./feature-data/history.tabs";
import HistoryTabs from "./parts/HistoryTabs/HistoryTabs";
import HistoryPeoplePanel from "./parts/HistoryPeoplePanel/HistoryPeoplePanel";

/**
 * History interface.
 *
 * Renders recent news/profile activity in the shared three-column shell and can
 * swap the main list for an embedded `NewsDetailPanel` when route state or feed
 * actions select a news item.
 *
 * @param {Object} [props={}] - Page props.
 * @param {Function} [props.onNavigatePath] - Route navigation callback.
 * @returns {import("react").ReactElement} History screen.
 */
export default function HistoryPage({ onNavigatePath } = {}) {
  const { t } = useI18n();
  const {
    activeTab,
    activePeople,
    activeNews,
    asideRef,
    contentRegionRef,
    detailConversationMode,
    handleAddNews,
    handleAsideSearchSubmit,
    handleCloseNewsDetail,
    handleEditNews,
    handleLogout,
    handleNavigate,
    handleOpenProfile,
    handleTabChange,
    historyFeedBehaviorContract,
    scrollContainerRef,
    selectedNews,
    selectedCommentId,
    topExploreTrends,
  } = useHistoryController({ onNavigatePath });

  const hydratedHistoryTabs = useMemo(
    () => HISTORY_TABS.map((tab) => ({
      ...tab,
      label: t(tab.labelKey, {}, tab.id),
    })),
    [t]
  );

  useParallelAsideScroll({ asideRef, scrollContainerRef: contentRegionRef });

  return (
    <SidebarActionsProvider
      value={{
        onNavigate: handleNavigate,
        onAddNews: handleAddNews,
        onLogout: handleLogout,
      }}
    >
      <NewsProfileProvider onOpenProfile={handleOpenProfile}>
        <AppThreeColumnScreen
          sidebar={<NavigationSidebar />}
          main={
            <section className={styles.historyMain} aria-label={t("history.mainSectionLabel", {}, "Actividad reciente")}>
              <div className={styles.historyScrollArea} ref={scrollContainerRef}>
                {selectedNews ? (
                  // Keep detail inside the History main scroll area so close/back
                  // can restore the list without rebuilding the app shell.
                  <NewsDetailPanel
                    className={styles.historyDetailPanel}
                    news={selectedNews}
                    onBack={handleCloseNewsDetail}
                    backButtonAriaLabel={t("aria.backToHistory", {}, "Volver al historial")}
                    onEditNews={handleEditNews}
                    visibilityRootRef={contentRegionRef}
                    initialConversationMode={detailConversationMode}
                    initialSelectedCommentId={selectedCommentId}
                    autoFocusComposer={detailConversationMode === "discursion"}
                  />
                ) : (
                  <>
                    <HistoryTabs
                      tabs={hydratedHistoryTabs}
                      activeTab={activeTab}
                      onTabChange={handleTabChange}
                    />

                    <div className={styles.historyBody}>
                      {activeTab === "news" ? (
                        // Feed behavior is adapter-driven: the list stays generic
                        // while History owns route snapshots and fallback detail.
                        <section
                          id="history-panel-news"
                          aria-label={t("history.newsHistoryLabel", {}, "Historial de publicaciones")}
                          role="tabpanel"
                          tabIndex={0}
                        >
                          <FeedItemList
                            type={FEED_ITEM_TYPE.news}
                            items={activeNews}
                            emptyMessage={t("history.emptyNews", {}, "Todavía no guardaste publicaciones aquí.")}
                            feedBehaviorContract={{
                              ...historyFeedBehaviorContract,
                              onOpenProfile: handleOpenProfile,
                            }}
                            onEditNews={handleEditNews}
                          />
                        </section>
                      ) : null}

                      {activeTab === "people" ? (
                        <section
                          id="history-panel-personas"
                          aria-label={t("history.followedProfilesLabel", {}, "Perfiles seguidos recientemente")}
                          role="tabpanel"
                          tabIndex={0}
                        >
                          <HistoryPeoplePanel
                            people={activePeople}
                            onOpenProfile={handleOpenProfile}
                          />
                        </section>
                      ) : null}

                      {activeTab === "direct" ? (
                        <section
                          id="history-panel-directo"
                          aria-label={t("history.directsHistoryLabel", {}, "Historial de directos")}
                          role="tabpanel"
                          tabIndex={0}
                        >
                          <p className={styles.emptyState}>
                            {t("history.emptyDirect", {}, "Los directos estarán disponibles próximamente en esta sección.")}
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
                title={t("history.followedTrendsTitle", {}, "Tendencias que sigues")}
                titleId="history-trends-title"
                items={topExploreTrends}
                onAction={() => handleNavigate("Explorar")}
              />

              <FeaturedSourcesPanel
                title={t("history.sourcesTitle", {}, "Fuentes que te mantienen al día")}
                titleId="history-featured-sources"
                items={HISTORY_SOURCES}
                headerActionLabel={t("history.manageLists", {}, "Gestionar listas")}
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
      </NewsProfileProvider>
    </SidebarActionsProvider>
  );
}
