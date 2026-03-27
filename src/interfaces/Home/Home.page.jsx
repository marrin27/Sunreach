import styles from "./Home.module.css";
import { FeedItemList, NewsDetailPanel } from "../../components/feeds";
import ForumHomeFeedSection from "../../components/feeds/forumHome";
import AsideSearch from "../../components/aside/AsideSearch";
import FeaturedSourcesPanel from "../../components/aside/FeaturedSourcesPanel";
import { TrendPanel } from "../../components/aside/TrendPanel";
import AppThreeColumnScreen from "../../shared/layout/AppThreeColumnScreen";
import NewsComposerModal from "../../components/modals/NewsComposerModal";
import EntityFilterBar from "../../components/uiUtils/EntityFilterBar";
import ContextNoticeBar from "../../components/uiUtils/ContextNoticeBar";
import { TabsNav } from "../../components/menus/TabsNav";
import { useAppShell } from "../../shared/contexts/AppShellContext";
import { useViewStateScope } from "../../shared/contexts/ViewStateScopeContext";
import { NewsProfileProvider } from "../../shared/contexts/NewsProfileContext";
import { SidebarActionsProvider } from "../../shared/contexts/SidebarActionsContext";
import { NavigationSidebar } from "../../components/menus/NavigationSidebar";
import {
  CURRENT_USER,
  HOME_SOURCES,
} from "./feature-data";
import useHomeController from "./logic/useHomeController";

export default function HomePage({
  shouldOpenComposer = false,
  onComposerIntentHandled,
  onComposerClosed,
  initialScrollTop,
  initialSelectedNewsId,
  initialSelectedOpinionId,
  onRememberState,
  renderOnlyComposer = false,
  composerPresetNews = null,
  composerForumContext = null,
} = {}) {
  const viewStateScope = useViewStateScope();
  const resolvedInitialScrollTop =
    initialScrollTop ?? viewStateScope?.initialScrollTop ?? 0;
  const resolvedInitialSelectedNewsId =
    initialSelectedNewsId ?? viewStateScope?.initialSelectedNewsId ?? null;
  const resolvedInitialSelectedOpinionId =
    initialSelectedOpinionId ?? viewStateScope?.initialSelectedOpinionId ?? null;
  const resolvedRememberState =
    onRememberState ?? viewStateScope?.onRememberState;
  const resolvedInitialActiveFeedTab =
    viewStateScope?.initialActiveFeedTab ?? "suscripciones";
  const {
    onNavigateSection,
    onLogout,
    onOpenProfile,
    onSubmitGlobalSearch,
  } = useAppShell();

  const {
    shouldRenderFullLayout,
    scrollContainerRef,
    asideRef,
    selectedFeedEntity,
    detailConversationMode,
    isLoadingNews,
    newsError,
    subscriptions,
    activeSubscription,
    timelineNews,
    activeFeedTab,
    activeForumFeed,
    activeForumFeedId,
    feedForumItems,
    homeFeedNews,
    topExploreTrends,
    isModalOpen,
    activeComposerPreset,
    availableForumTargets,
    feedItemType,
    createNewsComment,
    handleNavClick,
    handleOpenModal,
    handleLogout,
    handleCloseNewsDetail,
    handleDetailNewsUpdate,
    handleEditNews,
    handleToggleSubscription,
    handleSelectFeedTab,
    setActiveForumFeedId,
    handleOpenSubscriptionsPanel,
    handleOpenExplore,
    handleOpenFeaturedSourceProfile,
    handleOpenDiscussionShortcut,
    handleAsideSearchSubmit,
    handleCloseModal,
    publishComposer,
    handleProfileOpen,
  } = useHomeController({
    shouldOpenComposer,
    onComposerIntentHandled,
    onComposerClosed,
    initialScrollTop: resolvedInitialScrollTop,
    initialSelectedNewsId: resolvedInitialSelectedNewsId,
    initialSelectedOpinionId: resolvedInitialSelectedOpinionId,
    onRememberState: resolvedRememberState,
    renderOnlyComposer,
    composerPresetNews,
    composerForumContext,
    routeIdentity: viewStateScope?.routeKey ?? "home:suscripciones",
    onNavigateSection,
    onLogout,
    onOpenProfile,
    onSubmitGlobalSearch,
    initialActiveFeedTab: resolvedInitialActiveFeedTab,
  });

  const mainContent = (
    <section className={styles.feed} aria-label="Noticias más recientes">
      {selectedFeedEntity ? (
        <NewsDetailPanel
          className={styles.feedDetail}
          news={selectedFeedEntity}
          backButtonAriaLabel="Volver al inicio"
          onBack={handleCloseNewsDetail}
          onCreateComment={createNewsComment}
          onNewsUpdate={handleDetailNewsUpdate}
          onEditNews={handleEditNews}
          visibilityRootRef={scrollContainerRef}
          initialConversationMode={detailConversationMode}
          autoFocusComposer={detailConversationMode === "discursion"}
        />
      ) : (
        <>
          <div className={styles.feedTimeline}>
            <button
              type="button"
              className={styles.composerLauncher}
              onClick={handleOpenModal}
              aria-label="Abrir compositor de noticias"
            >
              {CURRENT_USER?.avatarUrl ? (
                <img
                  src={CURRENT_USER.avatarUrl}
                  alt={CURRENT_USER.displayName}
                  className={styles.composerLauncherAvatar}
                />
              ) : (
                <span className={styles.composerLauncherAvatar}>
                  {CURRENT_USER?.initials ?? "TU"}
                </span>
              )}
              <span className={styles.composerLauncherText}>
                ¿Qué está pasando?
              </span>
            </button>
            <TabsNav
              tabs={[
                { id: "suscripciones", label: "Suscripciones" },
                { id: "foros", label: "Foros" },
              ]}
              variant="menu-panel"
              activeTab={activeFeedTab}
              onTabChange={handleSelectFeedTab}
              ariaLabel="Tipo de feed en inicio"
            />
            {activeFeedTab === "suscripciones" ? (
              <>
                <EntityFilterBar
                  items={subscriptions}
                  activeId={activeSubscription?.id ?? null}
                  onToggle={handleToggleSubscription}
                  actionLabel="Siguiendo"
                  actionIcon="fa-solid fa-user-check"
                  onAction={handleOpenSubscriptionsPanel}
                  emptyLabel="Aún no sigues a ningún medio."
                />
                {activeSubscription ? (
                  <ContextNoticeBar
                    text={
                      <>
                        Mostrando noticias de <strong>{activeSubscription.displayName}</strong>.
                      </>
                    }
                    actionLabel="Quitar filtro"
                    actionAriaLabel="Quitar filtro de noticias"
                    onAction={() => handleToggleSubscription(activeSubscription.id)}
                  />
                ) : null}
                <FeedItemList
                  type={feedItemType}
                  items={timelineNews}
                  isLoading={isLoadingNews}
                  error={newsError}
                  loadingMessage="Cargando noticias..."
                  emptyMessage={
                    activeSubscription
                      ? "No hay noticias recientes de esta suscripción."
                      : "Aún no hay noticias disponibles."
                  }
                  onOpenDiscussion={handleOpenDiscussionShortcut}
                  onEditNews={handleEditNews}
                />
              </>
            ) : (
              <ForumHomeFeedSection
                activeForumFeed={activeForumFeed}
                activeForumFeedId={activeForumFeedId}
                feedForumItems={feedForumItems}
                setActiveForumFeedId={setActiveForumFeedId}
                homeFeedNews={homeFeedNews}
                onOpenProfile={handleProfileOpen}
                emptyMessage="Aún no hay noticias en tus foros."
              />
            )}
          </div>
        </>
      )}
    </section>
  );

  const asideContent = (
    <>
      <AsideSearch className={styles.asideSearch} onSubmit={handleAsideSearchSubmit} />
      <TrendPanel
        title="Tendencias del vecindario"
        titleId="home-trends-title"
        items={topExploreTrends}
        onAction={handleOpenExplore}
      />
      <FeaturedSourcesPanel
        title="Fuentes destacadas"
        titleId="home-featured-sources-title"
        items={HOME_SOURCES}
        headerActionLabel="Ver todas"
        onHeaderAction={handleOpenSubscriptionsPanel}
        onItemClick={handleOpenFeaturedSourceProfile}
      />
    </>
  );

  const mainLayout = shouldRenderFullLayout ? (
    <SidebarActionsProvider
      value={{
        onNavigate: handleNavClick,
        onAddNews: handleOpenModal,
        onLogout: handleLogout,
      }}
    >
      <NewsProfileProvider onOpenProfile={handleProfileOpen}>
        <AppThreeColumnScreen
          sidebar={<NavigationSidebar />}
          main={mainContent}
          aside={asideContent}
          scrollContainerRef={scrollContainerRef}
          asideRef={asideRef}
          pageClassName={`${styles.homePage}`}
          layoutClassName={`${styles.homeLayout}`}
          contentClassName={styles.contentArea}
          asideClassName={styles.asideRail}
        />
      </NewsProfileProvider>
    </SidebarActionsProvider>
  ) : null;

  const composerModal = (
    <NewsComposerModal
      isOpen={isModalOpen}
      onClose={handleCloseModal}
      onPublish={publishComposer}
      presetNews={activeComposerPreset}
      currentUser={CURRENT_USER}
      forumContext={composerForumContext}
      availableForums={availableForumTargets}
    />
  );

  return (
    <>
      {mainLayout}
      {composerModal}
    </>
  );
}
