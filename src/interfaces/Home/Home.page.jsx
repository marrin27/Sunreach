import styles from "./Home.module.css";
import { FeedItemList, NewsDetailPanel } from "@/components/posts";
import ForumHomeFeedSection from "@/components/posts/forumHome/ForumHomeFeedSection";
import AppThreeColumnScreen from "@/layout/AppThreeColumnScreen";
import FeedComposerModal from "@/components/modals/PostComposerModal";
import EntityFilterBar from "@/components/bars/EntityFilterBar/EntityFilterBar";
import ContextNoticeBar from "@/components/bars/ContextNoticeBar";
import { TabsNav } from "@/components/menus/TabsNav";
import { useAppShell } from "@/application/appShell/context/AppShellContext";
import { useViewStateScope } from "@/application/state/context/ViewStateScopeContext";
import { FeedProfileProvider } from "@/components/posts/shared/context/FeedProfileContext";
import { SidebarActionsProvider } from "@/components/menus/NavigationSidebar/context/SidebarActionsContext";
import { NavigationSidebar } from "@/components/menus/NavigationSidebar";
import HomeAside from "./parts/HomeAside/HomeAside";import { useI18n } from "@/i18n/I18nContext";
import { HOME_FEED_TABS, normalizeHomeFeedTab } from "@/application/routing/tabs/homeFeedTabs";
import {
  getCurrentUser,
} from "./feature-data";
import { useHomeController } from "./hooks";

/**
 * HomePage component.
 *
 * Renders the main home interface with post tabs, news list, detail panel, and aside components.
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
 * @param {Object} [props.composerPresetFeed] - Preset news for composer.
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
  composerPresetFeed = null,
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
    featuredSources,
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
    composerPresetFeed,
    composerForumContext,
    routeIdentity: viewStateScope?.routeKey ?? "home:following",
    onNavigateSection,
    onLogout,
    onOpenProfile,
    onSubmitGlobalSearch,
    initialActiveFeedTab: resolvedInitialActiveFeedTab,
  });

  const currentUser = getCurrentUser();

  const homeMain = (
    <section className={styles.post} aria-label={t("home.feedSectionLabel", {}, "Most recent news")}>
      {selectedFeedEntity ? (
        <NewsDetailPanel
          className={styles.feedDetail}
          news={selectedFeedEntity}
          backButtonAriaLabel={t("aria.backToHome", {}, "Back to home")}
          onBack={handleCloseNewsDetail}
          onCreateComment={createNewsComment}
          onNewsUpdate={handleDetailNewsUpdate}
          onEditNews={handleEditNews}
          visibilityRootRef={scrollContainerRef}
          initialConversationMode={detailConversationMode}
          autoFocusComposer={detailConversationMode === "contribution"}
        />
      ) : (
        <>
          <div className={styles.feedTimeline}>
            <button
              type="button"
              className={styles.composerLauncher}
              onClick={handleOpenModal}
              aria-label={t("composer.openLabel", {}, "Open post Composer")}
            >
            {currentUser?.avatarUrl ? (
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.displayName}
                  className={styles.composerLauncherAvatar}
                />
              ) : (
                <span className={styles.composerLauncherAvatar}>
                  {currentUser?.initials ?? "TU"}
                </span>
              )}
              <span className={styles.composerLauncherText}>
                {t("composer.whatsHappening", {}, "What's happening?")}
              </span>
            </button>
            <TabsNav
              tabs={HOME_FEED_TABS}
              variant="menu-panel"
              activeTab={activeFeedTab}
              onTabChange={handleSelectFeedTab}
              ariaLabel={t("home.feedTabsAria", {}, "Post type in home")}
            />
            {activeFeedTab === "following" ? (
              <>
                <EntityFilterBar
                  items={subscriptions}
                  activeId={activeSubscription?.id ?? null}
                  onToggle={handleToggleSubscription}
                  actionLabel={t("home.subscriptionFilterLabel", {}, "Following")}
                  actionIcon="fa-solid fa-user-check"
                  onAction={handleOpenSubscriptionsPanel}
                  emptyLabel={t("home.noSubscriptionsLabel", {}, "You don't follow any sources yet.")}
                />
                {activeSubscription ? (
                  <ContextNoticeBar
                    text={
                      <>
                        {t("home.showingNewsFrom", {}, "Showing news from")} <strong>{activeSubscription.displayName}</strong>.
                      </>
                    }
                    actionLabel={t("home.removeFilterLabel", {}, "Remove filter")}
                    actionAriaLabel={t("home.removeFilterAria", {}, "Remove post filter ")}
                    onAction={() => handleToggleSubscription(activeSubscription.id)}
                  />
                ) : null}
                <FeedItemList
                  type={feedItemType}
                  items={timelineNews}
                  isLoading={isLoadingNews}
                  error={newsError}
                  loadingMessage={t("ui.loadingNews", {}, "Loading news...")}
                  emptyMessage={
                    activeSubscription
                       ? t("home.noRecentNews", {}, "No recent news from this subscription.")
                       : t("home.noNewsAvailable", {}, "No news available yet.")
                  }
                  emptyDescription={t("home.emptyDescription", {}, "Follow sources or explore trending topics to start seeing news here.")}
                  emptyIcon="fa-regular fa-newspaper"
                  emptyIconLabel={t("home.emptyIconAria", {}, "News")}
                  emptyActionLabel={t("home.exploreNews", {}, "Explore news")}
                  onEmptyAction={() => onNavigateSection?.("Explore")}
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
                emptyMessage={t("home.emptyForumNews", {}, "No news in your forums yet.")}
                emptyDescription={t("home.emptyDescription", {}, "Follow sources or explore trending topics to start seeing news here.")}
                emptyIcon="fa-regular fa-newspaper"
                emptyIconLabel={t("home.emptyIconAria", {}, "News")}
                emptyActionLabel={t("forums.discoverForums", {}, "Discover forums")}
                onEmptyAction={() => onNavigateSection?.("Forums")}
              />
            )}
          </div>
        </>
      )}
    </section>
  );

  const homeAside = (
    <HomeAside
      topExploreTrends={topExploreTrends}
      featuredSources={featuredSources}
      onAsideSearchSubmit={handleAsideSearchSubmit}
      onOpenExplore={handleOpenExplore}
      onOpenSubscriptionsPanel={handleOpenSubscriptionsPanel}
      onOpenProfile={handleOpenFeaturedSourceProfile}
    />
  );

  const mainLayout = shouldRenderFullLayout ? (
    <SidebarActionsProvider
      value={{
        onNavigate: handleNavClick,
        onAddNews: handleOpenModal,
        onLogout: handleLogout,
      }}
    >
      <FeedProfileProvider onOpenProfile={handleProfileOpen}>
        <AppThreeColumnScreen
          sidebar={<NavigationSidebar />}
          main={homeMain}
          aside={homeAside}
          scrollContainerRef={scrollContainerRef}
          asideRef={asideRef}
          pageClassName={`${styles.homePage}`}
          layoutClassName={`${styles.homeLayout}`}
          contentClassName={styles.contentArea}
          asideClassName={styles.asideRail}
        />
      </FeedProfileProvider>
    </SidebarActionsProvider>
  ) : null;

  const composerModal = (
    <FeedComposerModal
      isOpen={isModalOpen}
      onClose={handleCloseModal}
      onPublish={publishComposer}
      presetFeed={activeComposerPreset}
      currentUser={currentUser}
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
