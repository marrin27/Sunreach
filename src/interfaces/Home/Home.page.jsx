import styles from "./Home.module.css";
import { FeedItemList, NewsDetailPanel } from "../../components/feeds";
import ForumHomeFeedSection from "../../components/feeds/forumHome/ForumHomeFeedSection";
import AsideSearch from "../../components/aside/AsideSearch";
import FeaturedSourcesPanel from "../../components/aside/FeaturedSourcesPanel";
import { TrendPanel } from "../../components/aside/TrendPanel";
import AppThreeColumnScreen from "../../layout/AppThreeColumnScreen";
import NewsComposerModal from "../../components/modals/NewsComposerModal";
import EntityFilterBar from "../../components/uiUtils/EntityFilterBar/EntityFilterBar";
import ContextNoticeBar from "../../components/uiUtils/ContextNoticeBar";
import { TabsNav } from "../../components/menus/TabsNav";
import { useAppShell } from "@/application/appRouter/shell/context/AppShellContext";
import { useViewStateScope } from "@/application/state/context/ViewStateScopeContext";
import { NewsProfileProvider } from "@/components/feeds/profileActions/NewsProfileContext";
import { SidebarActionsProvider } from "@/components/menus/NavigationSidebar/context/SidebarActionsContext";
import { NavigationSidebar } from "../../components/menus/NavigationSidebar";
import { useI18n } from "../../contexts/I18nContext";
import { HOME_FEED_TABS, normalizeHomeFeedTab } from "@/application/navigation/tabs/homeFeedTabs";
import {
  CURRENT_USER,
  HOME_SOURCES,
} from "./feature-data";
import { useHomeController } from "./hooks";

/**
 * HomePage component.
 *
 * Renders the main home interface with feed tabs, news list, detail panel, and aside components.
 * Supports composer modal for creating news, scroll restoration, and initial selection of items.
 *
 * @param {Object} props - Component props.
 * @param {boolean} [props.shouldOpenComposer=false] - Whether to open the composer modal initially.
 * @param {Function} [props.onComposerIntentHandled] - Callback when composer intent is handled.
 * @param {Function} [props.onComposerClosed] - Callback when composer is closed.
 * @param {number} [props.initialScrollTop] - Initial scroll position.
 * @param {string} [props.initialSelectedNewsId] - Initial selected news ID.
 * @param {string} [props.initialSelectedOpinionId] - Initial selected opinion ID.
 * @param {Function} [props.onRememberState] - Callback to remember state.
 * @param {boolean} [props.renderOnlyComposer=false] - Whether to render only the composer.
 * @param {Object} [props.composerPresetNews] - Preset news for composer.
 * @param {Object} [props.composerForumContext] - Forum context for composer.
 * @returns {import("react").ReactElement} The HomePage component.
 */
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
  const { t } = useI18n();
  const viewStateScope = useViewStateScope();
  const resolvedInitialScrollTop =
    initialScrollTop ?? viewStateScope?.initialScrollTop ?? 0;
  const resolvedInitialSelectedNewsId =
    initialSelectedNewsId ?? viewStateScope?.initialSelectedNewsId ?? null;
  const resolvedInitialSelectedOpinionId =
    initialSelectedOpinionId ?? viewStateScope?.initialSelectedOpinionId ?? null;
  const resolvedRememberState =
    onRememberState ?? viewStateScope?.onRememberState;
  const resolvedInitialActiveFeedTab = normalizeHomeFeedTab(
    viewStateScope?.initialActiveFeedTab ?? "following"
  );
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
    homeFeedBehaviorContract,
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
    routeIdentity: viewStateScope?.routeKey ?? "home:following",
    onNavigateSection,
    onLogout,
    onOpenProfile,
    onSubmitGlobalSearch,
    initialActiveFeedTab: resolvedInitialActiveFeedTab,
  });

  const mainContent = (
    <section className={styles.feed} aria-label={t("home.feedSectionLabel", {}, "Noticias más recientes")}>
      {selectedFeedEntity ? (
        <NewsDetailPanel
          className={styles.feedDetail}
          news={selectedFeedEntity}
          backButtonAriaLabel={t("aria.backToHome", {}, "Volver al inicio")}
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
              aria-label={t("composer.openLabel", {}, "Abrir compositor de noticias")}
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
                {t("composer.whatsHappening", {}, "¿Qué está pasando?")}
              </span>
            </button>
            <TabsNav
              tabs={HOME_FEED_TABS}
              variant="menu-panel"
              activeTab={activeFeedTab}
              onTabChange={handleSelectFeedTab}
              ariaLabel={t("home.feedTabsAria", {}, "Tipo de feed en inicio")}
            />
            {activeFeedTab === "following" ? (
              <>
                <EntityFilterBar
                  items={subscriptions}
                  activeId={activeSubscription?.id ?? null}
                  onToggle={handleToggleSubscription}
                  actionLabel={t("home.subscriptionFilterLabel", {}, "Siguiendo")}
                  actionIcon="fa-solid fa-user-check"
                  onAction={handleOpenSubscriptionsPanel}
                  emptyLabel={t("home.noSubscriptionsLabel", {}, "Aún no sigues a ningún medio.")}
                />
                {activeSubscription ? (
                  <ContextNoticeBar
                    text={
                      <>
                        {t("home.showingNewsFrom", {}, "Mostrando noticias de")} <strong>{activeSubscription.displayName}</strong>.
                      </>
                    }
                    actionLabel={t("home.removeFilterLabel", {}, "Quitar filtro")}
                    actionAriaLabel={t("home.removeFilterAria", {}, "Quitar filtro de noticias")}
                    onAction={() => handleToggleSubscription(activeSubscription.id)}
                  />
                ) : null}
                <FeedItemList
                  type={feedItemType}
                  items={timelineNews}
                  isLoading={isLoadingNews}
                  error={newsError}
                  loadingMessage={t("ui.loadingNews", {}, "Cargando noticias...")}
                  emptyMessage={
                    activeSubscription
                      ? t("home.noRecentNews", {}, "No hay noticias recientes de esta suscripción.")
                      : t("home.noNewsAvailable", {}, "Aún no hay noticias disponibles.")
                  }
                  feedBehaviorContract={{
                    ...homeFeedBehaviorContract,
                    onOpenProfile: handleProfileOpen,
                  }}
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
                feedBehaviorContract={{
                  ...homeFeedBehaviorContract,
                  onOpenProfile: handleProfileOpen,
                }}
                emptyMessage={t("home.emptyForumNews", {}, "Aún no hay noticias en tus foros.")}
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
        title={t("home.neighborhoodTrendsTitle", {}, "Tendencias del vecindario")}
        titleId="home-trends-title"
        items={topExploreTrends}
        onAction={handleOpenExplore}
      />
      <FeaturedSourcesPanel
        title={t("home.featuredSourcesTitle", {}, "Fuentes destacadas")}
        titleId="home-featured-sources-title"
        items={HOME_SOURCES}
        headerActionLabel={t("home.viewAllSources", {}, "Ver todas")}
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
