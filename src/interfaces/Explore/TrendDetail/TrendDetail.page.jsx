import layoutStyles from "../../../shared/layout/AppLayout.module.css";
import threeColumnStyles from "../../../shared/layout/ThreeColumnLayout.module.css";
import styles from "./TrendDetail.module.css";
import { NavigationSidebar } from "../../../components/menus/NavigationSidebar";
import FeaturedSourcesPanel from "../../../components/aside/FeaturedSourcesPanel";
import { TabsNav } from "../../../components/menus/TabsNav";
import { FEED_ITEM_TYPE, FeedItemList, NewsDetailPanel } from "../../../components/feeds";
import IconButton from "../../../components/uiUtils/IconButton";
import { SidebarActionsProvider } from "../../../shared/contexts/SidebarActionsContext";
import { NewsProfileProvider } from "../../../shared/contexts/NewsProfileContext";
import useTrendDetailController, { conversationTabs } from "./TrendDetail.logic";

/**
 * Interfaz dedicada a mostrar el detalle de una tendencia concreta imitando el
 * diseño de la captura proporcionada. La columna principal cambia su estructura
 * mientras que las columnas laterales conservan el contenido original.
 *
 * Ahora que la vista vive dentro de la interfaz de explorar, la navegación
 * mantiene todo el contexto editorial sin mezclarse con la portada de Inicio.
 */
export default function TrendDetailPage({
  trendId,
  onCloseTrend,
  initialSelectedNewsId = null,
  initialScrollTop = 0,
  onRememberState,
}) {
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
    handleOpenDiscussionShortcut,
    handleProfileOpen,
    inlineComposerRef,
    isInlineComposerVisible,
    orderedNews,
    resolvedTrend,
    scrollAreaRef,
    selectedNews,
    setInlineComposerVisible,
    trendNews,
  } = useTrendDetailController({
    trendId,
    onCloseTrend,
    initialSelectedNewsId,
    initialScrollTop,
    onRememberState,
  });

  return (
    <SidebarActionsProvider
      value={{
        onNavigate: handleNavigate,
        onAddNews: handleAddNews,
        onLogout: handleLogout,
      }}
    >
      <NewsProfileProvider onOpenProfile={handleProfileOpen}>
        <div className={`${layoutStyles.page} ${styles.detailPage}`}>
          <div className={`${layoutStyles.layout} ${styles.detailLayout}`}>
            <NavigationSidebar className={layoutStyles.sidebarRail} />

            <div
              ref={contentRegionRef}
              className={`${layoutStyles.contentRegion} ${threeColumnStyles.threeColumnLayout} ${styles.contentArea}`.trim()}
            >
              <div className={threeColumnStyles.threeColumnMain}>
                {!selectedNews ? (
                  <section
                    className={styles.detailMain}
                    aria-label={
                      resolvedTrend
                        ? `Detalle ampliado de ${resolvedTrend.topic}`
                        : "Detalle de tendencia"
                    }
                  >
                    <div className={styles.scrollArea} ref={scrollAreaRef}>
                      <header className={styles.detailHeader}>
                        <IconButton
                          className={styles.backButton}
                          icon="fa-solid fa-arrow-left"
                          label="Volver a explorar"
                          onClick={handleBack}
                        />
                        <div className={styles.headerContent}>
                          <h1 className={styles.detailTitle}>
                            {resolvedTrend ? resolvedTrend.topic : "Tendencia no encontrada"}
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
                          No hemos encontrado información sobre la tendencia seleccionada.
                        </p>
                      )}

                      {trendNews.length > 0 ? (
                        <section
                          className={styles.detailNews}
                          aria-label="Publicaciones vinculadas a la tendencia"
                        >
                          <header className={styles.newsHeader}>
                            <h2 className={styles.newsTitle}>Conversación</h2>
                            <TabsNav
                              ariaLabel="Filtro de publicaciones de la tendencia"
                              className={styles.newsTabs}
                              tabs={conversationTabs}
                              activeTab={activeConversationTab}
                              onTabChange={(tabId) => handleChangeConversationTab(tabId)}
                            />
                          </header>

                          <div className={styles.newsBody}>
                            <FeedItemList
                              type={FEED_ITEM_TYPE.news}
                              items={orderedNews}
                              showEmptyState={false}
                              onOpenDiscussion={handleOpenDiscussionShortcut}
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
                    title="Noticia"
                    onBack={handleCloseNewsDetail}
                    backButtonAriaLabel="Volver a la conversación de la tendencia"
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
                )}
              </div>

              <aside
                ref={asideRef}
                className={`${threeColumnStyles.threeColumnAside} ${styles.rightRail}`.trim()}
                aria-label="foro"
              >
                <div
                  className={threeColumnStyles.threeColumnAsideInner}
                  data-aside-inner
                >
                  <FeaturedSourcesPanel
                    title="Fuentes destacadas"
                    titleId="trend-detail-featured-sources-title"
                    items={featuredVoices}
                    headerActionLabel="Ver todas las recomendaciones"
                    onItemClick={(item) => {
                      handleProfileOpen(item);
                    }}
                  />
                </div>
              </aside>
            </div>
          </div>
        </div>
      </NewsProfileProvider>
    </SidebarActionsProvider>
  );
}
