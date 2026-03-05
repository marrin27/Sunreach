import styles from "./Home.module.css";
import layoutStyles from "../../shared/styles/AppLayout.module.css";
import threeColumnStyles from "../../shared/styles/ThreeColumnLayout.module.css";
import { FeedItemList, PostDetailPanel } from "../../components/feeds";
import AsideSearch from "../../components/aside/AsideSearch";
import FeaturedSourcesPanel from "../../components/aside/FeaturedSourcesPanel";
import { TrendPanel } from "../../components/aside/TrendPanel";
import NewsComposerModal from "../../components/modals/NewsComposerModal";
import EntityFilterBar from "../../components/uiUtils/EntityFilterBar";
import ContextNoticeBar from "../../components/uiUtils/ContextNoticeBar";
import { useAppShell } from "../../shared/contexts/AppShellContext";
import { useViewStateScope } from "../../shared/contexts/ViewStateScopeContext";
import { PostProfileProvider } from "../../shared/contexts/PostProfileContext";
import { SidebarActionsProvider } from "../../shared/contexts/SidebarActionsContext";
import { NavigationSidebar } from "../../components/menus/NavigationSidebar";
import {
  CURRENT_USER,
  HOME_SOURCES,
} from "./data";
import useHomeController from "./logic/useHomeController";

export default function HomePage({
  shouldOpenComposer = false,
  onComposerIntentHandled,
  onComposerClosed,
  initialScrollTop,
  initialSelectedPostId,
  initialSelectedMediaId,
  onRememberState,
  renderOnlyComposer = false,
  composerPresetPost = null,
  composerForumContext = null,
} = {}) {
  const viewStateScope = useViewStateScope();
  const resolvedInitialScrollTop =
    initialScrollTop ?? viewStateScope?.initialScrollTop ?? 0;
  const resolvedInitialSelectedPostId =
    initialSelectedPostId ?? viewStateScope?.initialSelectedPostId ?? null;
  const resolvedInitialSelectedMediaId =
    initialSelectedMediaId ?? viewStateScope?.initialSelectedMediaId ?? null;
  const resolvedRememberState =
    onRememberState ?? viewStateScope?.onRememberState;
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
    selectedPost,
    detailConversationMode,
    selectedMediaId,
    isLoadingPosts,
    postsError,
    subscriptions,
    activeSubscription,
    timelinePosts,
    topExploreTrends,
    isModalOpen,
    activeComposerPreset,
    availableForumTargets,
    feedItemType,
    createPostComment,
    handleNavClick,
    handleOpenModal,
    handleLogout,
    handleClosePostDetail,
    handleMediaViewerRouteChange,
    handleMediaViewerRouteClose,
    handleDetailPostUpdate,
    handleEditPost,
    handleToggleSubscription,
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
    initialSelectedPostId: resolvedInitialSelectedPostId,
    initialSelectedMediaId: resolvedInitialSelectedMediaId,
    onRememberState: resolvedRememberState,
    renderOnlyComposer,
    composerPresetPost,
    composerForumContext,
    onNavigateSection,
    onLogout,
    onOpenProfile,
    onSubmitGlobalSearch,
  });

  const mainLayout = shouldRenderFullLayout ? (
    <SidebarActionsProvider
      value={{
        onNavigate: handleNavClick,
        onAddNews: handleOpenModal,
        onLogout: handleLogout,
      }}
    >
      <PostProfileProvider onOpenProfile={handleProfileOpen}>
        <div className={`${layoutStyles.page} ${styles.homePage}`}>
          <div className={`${layoutStyles.layout} ${styles.homeLayout}`}>
            <NavigationSidebar
              className={layoutStyles.sidebarRail}
            />

            <div
              ref={scrollContainerRef}
              className={`${layoutStyles.contentRegion} ${threeColumnStyles.threeColumnLayout} ${styles.contentArea}`.trim()}
            >
              <div className={threeColumnStyles.threeColumnMain}>
                <section className={styles.feed} aria-label="Noticias más recientes">
                  {selectedPost ? (
                    <PostDetailPanel
                      className={styles.feedDetail}
                      post={selectedPost}
                      backButtonAriaLabel="Volver al inicio"
                      onBack={handleClosePostDetail}
                      onCreateComment={createPostComment}
                      onPostUpdate={handleDetailPostUpdate}
                      onEditPost={handleEditPost}
                      visibilityRootRef={scrollContainerRef}
                      initialConversationMode={detailConversationMode}
                      autoFocusComposer={detailConversationMode === "discursion"}
                      routeMediaId={selectedMediaId}
                      onMediaViewerRouteChange={handleMediaViewerRouteChange}
                      onMediaViewerRouteClose={handleMediaViewerRouteClose}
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
                          items={timelinePosts}
                          isLoading={isLoadingPosts}
                          error={postsError}
                          loadingMessage="Cargando noticias..."
                          emptyMessage={
                            activeSubscription
                              ? "No hay noticias recientes de esta suscripción."
                              : "Aún no hay noticias disponibles."
                          }
                          onOpenDiscussion={handleOpenDiscussionShortcut}
                          onEditPost={handleEditPost}
                        />
                      </div>
                    </>
                  )}
                </section>
              </div>

              <aside
                ref={asideRef}
                className={`${threeColumnStyles.threeColumnAside} ${styles.asideRail}`.trim()}
                aria-label="Panel de contexto"
              >
                <div
                  className={threeColumnStyles.threeColumnAsideInner}
                  data-aside-inner
                >
                  <AsideSearch
                    className={styles.asideSearch}
                    onSubmit={handleAsideSearchSubmit}
                  />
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
                </div>
              </aside>
            </div>
          </div>
        </div>
      </PostProfileProvider>
    </SidebarActionsProvider>
  ) : null;

  const composerModal = (
    <NewsComposerModal
      isOpen={isModalOpen}
      onClose={handleCloseModal}
      onPublish={publishComposer}
      presetPost={activeComposerPreset}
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
