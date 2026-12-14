import styles from "./Home.module.css";
import { PostItemList } from "@/components/posts";
import ForumHomePostSection from "@/components/posts/forumHome";
import AppThreeColumnScreen from "@/layout/AppThreeColumnScreen";
import Avatar from "@/components/users/Avatar";
import PostComposerModal from "@/components/modals/PostComposerModal";
import EntityFilterBar from "@/components/bars/EntityFilterBar";
import ContextNoticeBar from "@/components/bars/ContextNoticeBar";
import { TabsNav } from "@/components/menus/TabsNav";
import { useAppShell } from "@/application/appShell/context/AppShellContext";
import { useViewStateScope } from "@/application/state/context/ViewStateScopeContext";
import { PostProfileProvider } from "@/components/posts/contexts";
import { SidebarActionsProvider } from "@/contexts/SidebarActionsContext";
import { useSidebarActionsValue } from "@/hooks/useSidebarActionsValue";
import { NAV_DESTINATIONS } from "@/application/navigation/sections";
import { NavigationSidebar } from "@/components/menus/NavigationSidebar";
import HomeAside from "./parts/HomeAside/HomeAside";
import { useI18n } from "@/i18n/I18nContext";
import { HOME_POST_TABS, normalizeHomePostTab } from "@/application/routing/tabs/homePostTabs";
import {
  getCurrentUser,
} from "./feature-data";
import { useHomeController } from "./hooks";

/**
 * HomePage component.
 *
 * Renders the main home interface with post tabs, news list, and aside components.
 * Supports composer modal for creating news, scroll restoration, and tab routing.
 *
 * @param {Object} props - Component props.
 * @param {boolean} [props.shouldOpenComposer=false] - Whether to open the composer modal initially.
 * @param {Function} [props.onComposerIntentHandled] - Callback when composer intent is handled.
 * @param {Function} [props.onComposerClosed] - Callback when composer is closed.
 * @param {number} [props.initialScrollTop] - Initial scroll position.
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
  onRememberState,
  renderOnlyComposer = false,
  composerPresetPost = null,
  composerForumContext = null,
} = {}) {
  const { t } = useI18n();
  const viewStateScope = useViewStateScope();
  const resolvedInitialScrollTop =
    initialScrollTop ?? viewStateScope?.initialScrollTop ?? 0;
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
    isLoadingNews,
    newsError,
    newsPagination,
    subscriptions,
    activeSubscription,
    timelineNews,
    activePostTab,
    activeForumPost,
    activeForumPostId,
    postForumItems,
    isLoadingForumItems,
    isLoadingSubscriptions,
    homePostNews,
    featuredSources,
    featuredSourcesError,
    topExploreTrends,
    isComposerOpen,
    activeComposerPreset,
    availableForumTargets,
    postItemType,
    homePostBehaviorContract,
    handleNavClick,
    handleOpenComposer,
    handleLogout,
    handleEditPost,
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
    <section className={styles.post} aria-label={t("home.postSectionLabel", {}, "Latest news")}>
      <div className={styles.postTimeline}>
        <button
          type="button"
          className={styles.composerLauncher}
          onClick={handleOpenComposer}
          aria-label={t("composer.openLabel", {}, "Open post composer")}
        >
          <Avatar
            avatarUrl={currentUser?.avatarUrl}
            displayName={currentUser?.displayName}
            handle={currentUser?.handle}
            className={styles.composerLauncherAvatar}
          />
          <span className={styles.composerLauncherText}>
            {t("composer.whatsHappening", {}, "What's happening?")}
          </span>
        </button>
        <TabsNav
          tabs={HOME_POST_TABS}
          variant="menu-panel"
          activeTab={activePostTab}
          onTabChange={handleSelectPostTab}
          ariaLabel={t("home.postTabsAria", {}, "Post type at home")}
        />
        {activePostTab === "following" ? (
          <>
            <EntityFilterBar
              items={isLoadingSubscriptions ? [] : subscriptions}
              isLoading={isLoadingSubscriptions}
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
                actionAriaLabel={t("home.removeFilterAria", {}, "Remove post filter")}
                onAction={() => handleToggleSubscription(activeSubscription.id)}
              />
            ) : null}
            <PostItemList
              type={postItemType}
              items={timelineNews}
              isLoading={isLoadingNews}
              error={newsError}
              loadMore={newsPagination}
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
              onEmptyAction={() => onNavigateSection?.(NAV_DESTINATIONS.EXPLORE)}
              postBehaviorContract={{
                ...homePostBehaviorContract,
                onOpenProfile: handleProfileOpen,
              }}
              onEditNews={handleEditPost}
            />
          </>
        ) : (
          <ForumHomePostSection
            activeForumPost={activeForumPost}
            activeForumPostId={activeForumPostId}
            postForumItems={postForumItems}
            isLoadingForumItems={isLoadingForumItems}
            isLoading={isLoadingNews}
            setActiveForumPostId={setActiveForumPostId}
            homePostNews={homePostNews}
            loadMore={newsPagination}
            onOpenProfile={handleProfileOpen}
            postBehaviorContract={{
              ...homePostBehaviorContract,
              onOpenProfile: handleProfileOpen,
            }}
            emptyMessage={t("home.emptyForumNews", {}, "There is no news in your forums yet.")}
            emptyDescription={t("home.emptyDescription", {}, "Follow sources or explore trending topics to start seeing news here.")}
            emptyIcon="fa-regular fa-newspaper"
            emptyIconLabel={t("home.emptyIconAria", {}, "News")}
            emptyActionLabel={t("forums.discoverForums", {}, "Discover forums")}
            onEmptyAction={() => onNavigateSection?.(NAV_DESTINATIONS.FORUMS)}
          />
        )}
      </div>
    </section>
  );

  const homeAside = (
    <HomeAside
      topExploreTrends={topExploreTrends}
      featuredSources={featuredSources}
      featuredSourcesError={featuredSourcesError}
      onAsideSearchSubmit={handleAsideSearchSubmit}
      onOpenExplore={handleOpenExplore}
      onOpenSubscriptionsPanel={handleOpenSubscriptionsPanel}
      onOpenProfile={handleOpenFeaturedSourceProfile}
    />
  );

  const sidebarActions = useSidebarActionsValue({
    onNavigate: handleNavClick,
    onAddPost: handleOpenComposer,
    onLogout: handleLogout,
  });

  const mainLayout = shouldRenderFullLayout ? (
    <SidebarActionsProvider value={sidebarActions}>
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
      isOpen={isComposerOpen}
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