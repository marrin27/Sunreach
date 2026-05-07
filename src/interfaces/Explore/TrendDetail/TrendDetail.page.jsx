import styles from "./TrendDetail.module.css";
import { NavigationSidebar } from "../../../components/menus/NavigationSidebar";
import FeaturedSourcesPanel from "../../../components/aside/FeaturedSourcesPanel";
import { TabsNav } from "../../../components/menus/TabsNav";
import { FEED_ITEM_TYPE, FeedItemList, NewsDetailPanel } from "../../../components/feeds";
import IconButton from "../../../components/uiUtils/IconButton";
import { SidebarActionsProvider } from "@/components/menus/NavigationSidebar/context/SidebarActionsContext";
import { NewsProfileProvider } from "@/components/feeds/profileActions/NewsProfileContext";
import AppThreeColumnScreen from "../../../layout/AppThreeColumnScreen";
import { useI18n } from "../../../contexts/I18nContext";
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

  const mainContent = !selectedNews ? (
    <section
      className={styles.detailMain}
      aria-label={
        resolvedTrend
          ? t("explore.trendDetailAria", { topic: resolvedTrend.topic }, `Detalle ampliado de ${resolvedTrend.topic}`)
          : t("explore.trendDetailFallbackAria", {}, "Detalle de tendencia")
      }
    >
      <div className={styles.scrollArea} ref={scrollAreaRef}>
                      <header className={styles.detailHeader}>
                        <IconButton
                          className={styles.backButton}
                          icon="fa-solid fa-arrow-left"
                          label={t("explore.backToExplore", {}, "Volver a explorar")}
                          onClick={handleBack}
                        />
                        <div className={styles.headerContent}>
                          <h1 className={styles.detailTitle}>
                            {resolvedTrend ? resolvedTrend.topic : t("explore.trendNotFoundTitle", {}, "Tendencia no encontrada")}
                          </h1>
                          {resolvedTrend ? (
                            <p className={styles.detailMeta}>{activityLabel}</p>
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
                          {t("explore.trendNotFoundMessage", {}, "No hemos encontrado información sobre la tendencia seleccionada.")}
                        </p>
                      )}

                      {trendNews.length > 0 ? (
                        <section
                          className={styles.detailNews}
                          aria-label={t("explore.trendRelatedPostsLabel", {}, "Publicaciones vinculadas a la tendencia")}
                        >
                          <header className={styles.newsHeader}>
                            <h2 className={styles.newsTitle}>{t("explore.conversationTitle", {}, "Conversación")}</h2>
                            <TabsNav
                              ariaLabel={t("explore.trendPostsFilterAria", {}, "Filtro de publicaciones de la tendencia")}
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
      title={t("explore.newsTitle", {}, "Noticia")}
      onBack={handleCloseNewsDetail}
      backButtonAriaLabel={t("explore.backToTrendConversation", {}, "Volver a la conversación de la tendencia")}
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
      autoFocusComposer={detailConversationMode === "discursion"}
    />
  );

  const asideContent = (
    <FeaturedSourcesPanel
      title={t("explore.featuredSourcesTitle", {}, "Fuentes destacadas")}
      titleId="trend-detail-featured-sources-title"
      items={featuredVoices}
      headerActionLabel={t("explore.viewAllRecommendations", {}, "Ver todas las recomendaciones")}
      onItemClick={(item) => {
        handleProfileOpen(item);
      }}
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
      <NewsProfileProvider onOpenProfile={handleProfileOpen}>
        <AppThreeColumnScreen
          sidebar={<NavigationSidebar />}
          main={mainContent}
          aside={asideContent}
          scrollContainerRef={contentRegionRef}
          asideRef={asideRef}
          pageClassName={styles.detailPage}
          layoutClassName={styles.detailLayout}
          contentClassName={styles.contentArea}
          asideClassName={styles.rightRail}
        />
      </NewsProfileProvider>
    </SidebarActionsProvider>
  );
}
