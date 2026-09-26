import styles from "./Home.module.css";
import { PostItemList, NewsDetailPanel } from "@/components/posts";
import ForumHomePostSection from "@/components/posts/forumHome/ForumHomePostSection";
import AppThreeColumnScreen from "@/layout/AppThreeColumnScreen";
import PostComposerModal from "@/components/modals/PostComposerModal";
import EntityFilterBar from "@/components/bars/EntityFilterBar/EntityFilterBar";
import ContextNoticeBar from "@/components/bars/ContextNoticeBar";
import { TabsNav } from "@/components/menus/TabsNav";
import { useAppShell } from "@/application/appShell/context/AppShellContext";
import { useViewStateScope } from "@/application/state/context/ViewStateScopeContext";
import { PostProfileProvider } from "@/components/posts/shared/context/PostProfileContext";
import { SidebarActionsProvider } from "@/components/menus/NavigationSidebar/context/SidebarActionsContext";
import { NavigationSidebar } from "@/components/menus/NavigationSidebar";
import HomeAside from "./parts/HomeAside/HomeAside";import { useI18n } from "@/i18n/I18nContext";
import { HOME_POST_TABS, normalizeHomePostTab } from "@/application/routing/tabs/homePostTabs";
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
 * @param {Object} [props.composerPresetPost] - Preset news for composer.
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
  composerPresetPost = null,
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
  const resolvedInitialActivePostTab = normalizeHomePostTab(
    viewStateScope?.initialActivePostTab ?? "following"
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
    selectedPostEntity,
    detailConversationMode,
    isLoadingNews,
    newsError,
    subscriptions,
    activeSubscription,
    timelineNews,
    activePostTab,
    activeForumPost,
    activeForumPostId,
    postForumItems,
    homePostNews,
    featuredSources,
    topExploreTrends,
    isModalOpen,
    activeComposerPreset,
    availableForumTargets,
    postItemType,
    homePostBehaviorContract,
    createNewsComment,
    handleNavClick,
    handleOpenModal,
    handleLogout,
    handleCloseNewsDetail,
    handleDetailNewsUpdate,
    handleEditNews,
    handleToggleSubscription,
    handleSelectPostTab,
    setActiveForumPostId,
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
    composerPresetPost,
    composerForumContext,
    routeIdentity: viewStateScope?.routeKey ?? "home:following",
    onNavigateSection,
    onLogout,
    onOpenProfile,
    onSubmitGlobalSearch,
    initialActivePostTab: resolvedInitialActivePostTab,
  });

  const currentUser = getCurrentUser();

  const homeMain = (
    <section className={styles.post} aria-label={t("home.postSectionLabel", {}, "Most recent news")}>
      {selectedPostEntity ? (
        <NewsDetailPanel
          className={styles.postDetail}
          news={selectedPostEntity}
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
          <div className={styles.postTimeline}>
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
              tabs={HOME_POST_TABS}
              variant="menu-panel"
              activeTab={activePostTab}
              onTabChange={handleSelectPostTab}
              ariaLabel={t("home.postTabsAria", {}, "Post type in home")}
            />
            {activePostTab === "following" ? (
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
                <PostItemList
                  type={postItemType}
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
                  postBehaviorContract={{
                    ...homePostBehaviorContract,
                    onOpenProfile: handleProfileOpen,
                  }}
                  onEditNews={handleEditNews}
                />
              </>
            ) : (
              <ForumHomePostSection
                activeForumPost={activeForumPost}
                activeForumPostId={activeForumPostId}
                postForumItems={postForumItems}
                setActiveForumPostId={setActiveForumPostId}
                homePostNews={homePostNews}
                onOpenProfile={handleProfileOpen}
                postBehaviorContract={{
                  ...homePostBehaviorContract,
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
      <PostProfileProvider onOpenProfile={handleProfileOpen}>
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
      </PostProfileProvider>
    </SidebarActionsProvider>
  ) : null;

  const composerModal = (
    <PostComposerModal
      isOpen={isModalOpen}
      onClose={handleCloseModal}
      onPublish={publishComposer}
      presetPost={activeComposerPreset}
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
