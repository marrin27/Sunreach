import styles from "./TrendDetail.module.css";
import { NavigationSidebar } from "@/components/menus/NavigationSidebar";
import TrendDetailAside from "./parts/TrendDetailAside/TrendDetailAside";
import { TabsNav } from "@/components/menus/TabsNav";
import { POST_ITEM_TYPE, PostItemList } from "@/components/posts";
import IconButton from "@/components/buttons/IconButton";
import { SidebarActionsProvider } from "@/contexts/SidebarActionsContext";
import { useSidebarActionsValue } from "@/hooks/useSidebarActionsValue";
import { PostProfileProvider } from "@/components/posts/contexts";
import AppThreeColumnScreen from "@/layout/AppThreeColumnScreen";
import { useI18n } from "@/i18n/I18nContext";
import useTrendDetailController, { TREND_DETAIL_CONVERSATION_TABS } from "./hooks/useTrendDetailController";

/**
 * Renders the detail page for a selected trend.
 *
 * The main column switches to the trend conversation layout while the side
 * columns preserve Explore navigation and editorial context.
 */
export default function TrendDetailPage({
  trendId,
  onCloseTrend,
  initialScrollTop = 0,
  onRememberState,
}) {
  const { t } = useI18n();
  const {
    activeConversationTab,
    activityLabel,
    lastUpdatedLabel,
    asideRef,
    contentRegionRef,
    detailNarrative,
    featuredSources,
    featuredSourcesError,
    handleAddPost,
    handleBack,
    handleChangeConversationTab,
    handleEditPost,
    handleLogout,
    handleNavigate,
    handleProfileOpen,
    isLoadingTrend,
    orderedNews,
    resolvedTrend,
    scrollAreaRef,
    trendPostBehaviorContract,
    trendNews,
    trendNewsLoadMore,
  } = useTrendDetailController({
    trendId,
    onCloseTrend,
    initialScrollTop,
    onRememberState,
  });

  const trendDetailMain = (
    <section
      className={styles.detailMain}
      aria-label={
        resolvedTrend
          ? t("explore.trendDetailAria", { topic: resolvedTrend.topic }, `Expanded detail of ${resolvedTrend.topic}`)
          : t("explore.trendDetailFallbackAria", {}, "Trend detail")
      }
    >
      <div className={styles.scrollArea} ref={scrollAreaRef}>
        <header className={styles.detailHeader}>
          <IconButton
            className={styles.backButton}
            icon="fa-solid fa-arrow-left"
            label={t("explore.backToExplore", {}, "Back to explore")}
            onClick={handleBack}
          />
          <div className={styles.headerContent}>
            <h1 className={styles.detailTitle}>
              {resolvedTrend
                ? resolvedTrend.topic
                : isLoadingTrend
                  ? ""
                  : t("explore.trendNotFoundTitle", {}, "Trend not found")}
            </h1>
            {resolvedTrend ? (
              <div className={styles.detailMeta}>
                <span>{lastUpdatedLabel}</span>
                {activityLabel ? <span className={styles.detailMetaSeparator} aria-hidden="true">·</span> : null}
                {activityLabel ? <span>{activityLabel}</span> : null}
              </div>
            ) : null}
          </div>
        </header>

        {resolvedTrend ? (
          <div className={styles.detailBody}>
            {detailNarrative.map((paragraph, index) => (
              <p key={`${resolvedTrend.id}-paragraph-${index}`}>{paragraph}</p>
            ))}
          </div>
        ) : isLoadingTrend ? null : (
          <p className={styles.detailBodyFallback}>
            {t("explore.trendNotFoundMessage", {}, "We couldn't find information about the selected trend.")}
          </p>
        )}

        {trendNews.length > 0 ? (
          <section
            className={styles.detailNews}
            aria-label={t("explore.trendRelatedPostsLabel", {}, "Posts related to trend")}
          >
            <header className={styles.newsHeader}>
              <h2 className={styles.newsTitle}>{t("explore.conversationTitle", {}, "Conversation")}</h2>
              <TabsNav
                ariaLabel={t("explore.trendPostsFilterAria", {}, "Trend posts filter")}
                className={styles.newsTabs}
                tabs={TREND_DETAIL_CONVERSATION_TABS}
                activeTab={activeConversationTab}
                onTabChange={(tabId) => handleChangeConversationTab(tabId)}
              />
            </header>

            <div className={styles.newsBody}>
              <PostItemList
                type={POST_ITEM_TYPE.news}
                items={orderedNews}
                loadMore={trendNewsLoadMore}
                showEmptyState={false}
                postBehaviorContract={{
                  ...trendPostBehaviorContract,
                  onOpenProfile: handleProfileOpen,
                }}
                onEditNews={handleEditPost}
              />
            </div>
          </section>
        ) : null}
      </div>
    </section>
  );

  const trendDetailAside = (
    <TrendDetailAside
      featuredSources={featuredSources}
      featuredSourcesError={featuredSourcesError}
      onOpenProfile={handleProfileOpen}
    />
  );

  const sidebarActions = useSidebarActionsValue({
    onNavigate: handleNavigate,
    onAddPost: handleAddPost,
    onLogout: handleLogout,
  });

  return (
    <SidebarActionsProvider value={sidebarActions}>
      <PostProfileProvider onOpenProfile={handleProfileOpen}>
        <AppThreeColumnScreen
          sidebar={<NavigationSidebar />}
          main={trendDetailMain}
          aside={trendDetailAside}
          scrollContainerRef={contentRegionRef}
          asideRef={asideRef}
          layoutClassName={styles.detailLayout}
          contentClassName={styles.contentArea}
          asideClassName={styles.rightRail}
        />
      </PostProfileProvider>
    </SidebarActionsProvider>
  );
}