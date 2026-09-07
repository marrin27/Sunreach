import styles from "./History.module.css";
import { useMemo } from "react";
import { NavigationSidebar } from "@/components/menus/NavigationSidebar";
import { FEED_ITEM_TYPE, FeedItemList, NewsDetailPanel } from "@/components/feeds";
import EmptyState from "@/components/feedback/EmptyState";
import HistoryAside from "./parts/HistoryAside/HistoryAside";
import useParallelAsideScroll from "@/hooks/useParallelAsideScroll";
import { SidebarActionsProvider } from "@/components/menus/NavigationSidebar/context/SidebarActionsContext";
import { NewsProfileProvider } from "@/components/feeds/profileActions/NewsProfileContext";
import { useI18n } from "@/i18n/I18nContext";
import AppThreeColumnScreen from "@/layout/AppThreeColumnScreen";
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

  const historyMain = (
    <section className={styles.historyMain} aria-label={t("history.mainSectionLabel", {}, "Recent activity")}>
      <div className={styles.historyScrollArea} ref={scrollContainerRef}>
        {selectedNews ? (
          <NewsDetailPanel
            className={styles.historyDetailPanel}
            news={selectedNews}
            onBack={handleCloseNewsDetail}
            backButtonAriaLabel={t("aria.backToHistory", {}, "Back to history")}
            onEditNews={handleEditNews}
            visibilityRootRef={contentRegionRef}
            initialConversationMode={detailConversationMode}
            initialSelectedCommentId={selectedCommentId}
            autoFocusComposer={detailConversationMode === "contribution"}
          />
        ) : (
          <>
            <HistoryTabs tabs={hydratedHistoryTabs} activeTab={activeTab} onTabChange={handleTabChange} />
            <div className={styles.historyBody}>
              {activeTab === "news" ? (
                <section id="history-panel-news" aria-label={t("history.newsHistoryLabel", {}, "Post history")} role="tabpanel" tabIndex={0}>
                  <FeedItemList
                    type={FEED_ITEM_TYPE.news}
                    items={activeNews}
                    emptyMessage={t("history.emptyNews", {}, "You haven't saved any posts here yet.")}
                    emptyDescription={t("history.emptyDescriptionNews", {}, "Save posts while reading to build your personal news history.")}
                    emptyIcon="fa-regular fa-newspaper"
                    emptyIconLabel={t("history.emptyIconAria", {}, "History")}
                    emptyActionLabel={t("home.exploreNews", {}, "Explore news")}
                    onEmptyAction={() => handleNavigate?.("Explore")}
                    feedBehaviorContract={{ ...historyFeedBehaviorContract, onOpenProfile: handleOpenProfile }}
                    onEditNews={handleEditNews}
                  />
                </section>
              ) : null}
              {activeTab === "people" ? (
                <section id="history-panel-personas" aria-label={t("history.followedUsersLabel", {}, "Recently followed profiles")} role="tabpanel" tabIndex={0}>
                  <HistoryPeoplePanel
                    people={activePeople}
                    onOpenProfile={handleOpenProfile}
                    emptyActionLabel={t("history.explorePeople", {}, "Explore people")}
                    onEmptyAction={() => handleNavigate?.("Explore")}
                  />
                </section>
              ) : null}
              {activeTab === "direct" ? (
                <section id="history-panel-directo" aria-label={t("history.directsHistoryLabel", {}, "Live history")} role="tabpanel" tabIndex={0}>
                  <EmptyState
                    icon="fa-solid fa-tower-broadcast"
                    iconLabel={t("history.emptyIconAria", {}, "History")}
                    title={t("history.emptyDirect", {}, "Live streams will be available soon in this section.")}
                    description={t("history.emptyDescriptionDirect", {}, "Follow live creators to catch their streams here.")}
                    actionLabel={t("history.exploreLive", {}, "Explore live")}
                    onAction={() => handleNavigate?.("Explore")}
                  />
                </section>
              ) : null}
            </div>
          </>
        )}
      </div>
    </section>
  );

  const historyAside = (
    <HistoryAside
      topExploreTrends={topExploreTrends}
      onAsideSearchSubmit={handleAsideSearchSubmit}
      onNavigate={handleNavigate}
      onOpenProfile={handleOpenProfile}
    />
  );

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
          main={historyMain}
          aside={historyAside}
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
