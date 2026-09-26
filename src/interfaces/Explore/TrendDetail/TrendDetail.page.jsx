import styles from "./TrendDetail.module.css";
import { NavigationSidebar } from "@/components/menus/NavigationSidebar";
import TrendDetailAside from "./parts/TrendDetailAside/TrendDetailAside";
import { TabsNav } from "@/components/menus/TabsNav";
import { FEED_ITEM_TYPE, FeedItemList, NewsDetailPanel } from "@/components/posts";
import IconButton from "@/components/uiUtils/IconButton";
import { SidebarActionsProvider } from "@/components/menus/NavigationSidebar/context/SidebarActionsContext";
import { FeedProfileProvider } from "@/components/posts/shared/context/PostProfileContext";import AppThreeColumnScreen from "@/layout/AppThreeColumnScreen";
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
  initialSelectedNewsId = null,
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
    detailConversationMode,
    detailNarrative,
    featuredVoices,
    handleAddNews,
    handleBack,
    handleChangeConversationTab,
    handleCloseNewsDetail,
    handleEditNews,
    handleFocusInlineComposer,
    handleLogout,
    handleNavigate,
    handleProfileOpen,
    inlineComposerRef,
    isInlineComposerVisible,
    orderedNews,
    resolvedTrend,
    scrollAreaRef,
    selectedNews,
    setInlineComposerVisible,
    trendFeedBehaviorContract,
    trendNews,
  } = useTrendDetailController({
    trendId,
    onCloseTrend,
    initialSelectedNewsId,
    initialScrollTop,
    onRememberState,
  });

  const trendDetailMain = !selectedNews ? (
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
                            {resolvedTrend ? resolvedTrend.topic : t("explore.trendNotFoundTitle", {}, "Trend not found")}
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
                      ) : (
                        <p className={styles.detailBodyFallback}>
                          {t("explore.trendNotFoundMessage", {}, "We couldn't find information about the selected trend.")}
                        </p>
                      )}

                      {trendNews.length > 0 ? (
                        <section
                          className={styles.detailNews}
                          aria-label={t("explore.trendRelatedPostsLabel", {}, "Posts linked to the trend")}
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
                            <FeedItemList
                              type={FEED_ITEM_TYPE.news}
                              items={orderedNews}
                              showEmptyState={false}
                              feedBehaviorContract={{
                                ...trendFeedBehaviorContract,
                                onOpenProfile: handleProfileOpen,
                              }}
                              onEditNews={handleEditNews}
                            />
                          </div>
                        </section>
                      ) : null}
      </div>
    </section>
  ) : (
    <NewsDetailPanel
      news={selectedNews}
      title={t("explore.newsTitle", {}, "News")}
      onBack={handleCloseNewsDetail}
      backButtonAriaLabel={t("explore.backToTrendConversation", {}, "Back to the trend conversation")}
      showReplyButton={!isInlineComposerVisible}
      onReply={handleFocusInlineComposer}
      onEditNews={handleEditNews}
      contentComponentProps={{
        onOpenReply: handleFocusInlineComposer,
        inlineComposerRef,
        onComposerVisibilityChange: setInlineComposerVisible,
      }}
      visibilityRootRef={contentRegionRef}
      initialConversationMode={detailConversationMode}
      autoFocusComposer={detailConversationMode === "contribution"}
    />
  );

  const trendDetailAside = (
    <TrendDetailAside featuredVoices={featuredVoices} onOpenProfile={handleProfileOpen} />
  );

  return (
    <SidebarActionsProvider
      value={{
        onNavigate: handleNavigate,
        onAddNews: handleAddNews,
        onLogout: handleLogout,
      }}
    >
      <FeedProfileProvider onOpenProfile={handleProfileOpen}>
        <AppThreeColumnScreen
          sidebar={<NavigationSidebar />}
          main={trendDetailMain}
          aside={trendDetailAside}
          scrollContainerRef={contentRegionRef}
          asideRef={asideRef}
          pageClassName={styles.detailPage}
          layoutClassName={styles.detailLayout}
          contentClassName={styles.contentArea}
          asideClassName={styles.rightRail}
        />
      </FeedProfileProvider>
    </SidebarActionsProvider>
  );
}
