import { useMemo, useRef } from "react";
import { useLocation } from "react-router-dom";
import styles from "./FeedDetailPanel.module.css";
import FeedItemCommentActionButton from "../comments/parts/FeedItemCommentActionButton";
import FeedDetailHeader from "./parts/FeedDetailHeader";
import FeedDetailMeta from "./parts/FeedDetailMeta";
import FeedDetailContentComposer from "./parts/FeedDetailContentComposer";
import FeedDetailFooter from "./parts/FeedDetailFooter";
import FeedDetailDiscussionToolbar from "./parts/FeedDetailDiscussionToolbar";
import { FeedMediaViewer } from "../media/FeedMediaViewer";
import { PostProfileProvider, usePostProfileAction } from "../../../shared/contexts/PostProfileContext";
import { PostThreadProvider } from "../../../shared/contexts/PostThreadContext";
import postConfig from "../post/post.config";
import { useFeedDetailController } from "./hooks/useFeedDetailController";
import layoutStyles from "../../../shared/styles/AppLayout.module.css";
import threeColumnStyles from "../../../shared/styles/ThreeColumnLayout.module.css";
import { NavigationSidebar } from "../../menus/NavigationSidebar";
import AsideSearch from "../../aside/AsideSearch";
import FeaturedSourcesPanel from "../../aside/FeaturedSourcesPanel";
import { TrendPanel } from "../../aside/TrendPanel";
import { SidebarActionsProvider } from "../../../shared/contexts/SidebarActionsContext";
import { useAppShell } from "../../../shared/contexts/AppShellContext";
import { CURRENT_PROFILE_HANDLE, getProfileByHandle } from "../../../shared/data/profiles";
import { getExploreParaTiTopTrends } from "../../../shared/data/explore";

export function FeedDetailPanel({
  className = "",
  title = "Noticia",
  backButtonAriaLabel = "Volver a la vista anterior",
  onBack,
  item,
  config,
  onCreateComment,
  onPostUpdate,
  onEditPost,
  onOpenProfile,
  contentComponentProps = {},
  visibilityRootRef,
  variant = "default",
  initialConversationMode = "comentarios",
  initialSelectedCommentId = null,
  autoFocusComposer = false,
  onMediaSelect,
  activeMediaState = null,
  renderAfterPost = null,
  commentComposerExtras = null,
  replyModalProps = null,
  hideHeader = false,
  useMiniPostHeader = false,
  allowDiscussion = true,
  showReputation = true,
  hideConversation = false,
  showPageLabel = true,
  withThreeColumnLayout = false,
  disableInlineMediaViewer = false,
  disableRouteShell = false
}) {
  const resolvedConfig = config ?? postConfig;
  const resolvedPost = resolvedConfig.mapItemToPost?.(item) ?? item;
  const panelProps = resolvedConfig.getPanelProps?.({ item: resolvedPost, post: resolvedPost }) ?? {};
  const resolvedTitle = panelProps.title ?? title;
  const resolvedBackButtonAriaLabel = panelProps.backButtonAriaLabel ?? backButtonAriaLabel;
  const resolvedAllowDiscussion = panelProps.allowDiscussion ?? allowDiscussion;
  const resolvedShowReputation = panelProps.showReputation ?? showReputation;
  const resolvedHideConversation = panelProps.hideConversation ?? hideConversation;
  const resolvedShowPageLabel = panelProps.showPageLabel ?? showPageLabel;
  const resolvedCommentComposerExtras = panelProps.commentComposerExtras ?? commentComposerExtras;
  const resolvedReplyModalProps = panelProps.replyModalProps ?? replyModalProps;
  const resolvedRenderAfterPost = panelProps.renderAfterPost ?? renderAfterPost;
  const resolvedContentComponentProps = {
    ...contentComponentProps,
    ...(panelProps.contentComponentProps ?? {}),
  };
  const isCompact = variant === "compact";

  const activeMediaKey = useMemo(() => {
    if (!activeMediaState?.origin) return null;
    if (activeMediaState.origin === "post") return `post:${resolvedPost?.id ?? "post"}`;
    if (activeMediaState.pageId) return `page:${activeMediaState.pageId}`;
    if (Number.isFinite(activeMediaState.pageIndex)) return `page:index:${activeMediaState.pageIndex}`;
    return null;
  }, [activeMediaState, resolvedPost?.id]);

  const controller = useFeedDetailController({
    resolvedPost,
    panelProps: {
      resolvedAllowDiscussion,
      initialConversationMode,
      initialSelectedCommentId,
      autoFocusComposer,
      isCompact,
      onBack,
      activeMediaKey,
      disableInlineMediaViewer,
    },
    onMediaSelect,
    onCreateComment,
    onPostUpdate,
    onEditPost,
    visibilityRootRef,
  });

  const { state, actions, derived, refs } = controller;
  const contextOpenProfile = usePostProfileAction();
  const resolvedOpenProfile = onOpenProfile ?? contextOpenProfile;
  const asideRef = useRef(null);
  const location = useLocation();
  const {
    onNavigateSection,
    onLogout,
    onRequestAddNews,
    onOpenProfile: onOpenProfileFromShell,
    onSubmitGlobalSearch,
  } = useAppShell();
  const topExploreTrends = useMemo(() => getExploreParaTiTopTrends(), []);
  const featuredSources = useMemo(
    () =>
      ["@BilbaoVigilante", "@SevillaMueve", "@RadioCosta"]
        .map((handle) => getProfileByHandle(handle))
        .filter(Boolean)
        .map((profile) => ({
          id: profile.id,
          displayName: profile.displayName,
          handle: profile.handle,
          initials: profile.initials,
          avatarColor: profile.avatarColor,
          description: profile.bio,
        })),
    []
  );

  const mergedContentComponentProps = {
    variant: resolvedContentComponentProps?.variant ?? (isCompact ? "compact" : "default"),
    ...resolvedContentComponentProps,
    contentActionsProps: {
      ...resolvedContentComponentProps?.contentActionsProps,
      ...derived.discussionShortcutProps,
    },
    showActions: resolvedContentComponentProps?.showActions ?? true,
    showReputation: resolvedContentComponentProps?.showReputation ?? resolvedShowReputation,
    allowDiscussion: resolvedContentComponentProps?.allowDiscussion ?? resolvedAllowDiscussion,
  };

  const shouldRenderContent = Boolean(state.currentPost);

  const renderDiscussionToolbar = () => (
    <FeedDetailDiscussionToolbar
      discussionIntent={state.discussionIntent}
      discussionAttachments={state.discussionAttachments}
      discussionError={state.discussionError}
      isAddingDiscussionLink={state.isAddingDiscussionLink}
      discussionLinkDraft={state.discussionLinkDraft}
      discussionIntentOptions={derived.discussionIntentOptions}
      onIntentChange={actions.setDiscussionIntent}
      onFileSelect={actions.handleDiscussionFilesSelected}
      onToggleLinkInput={actions.handleDiscussionLinkToggle}
      onRemoveMedia={actions.handleDiscussionMediaRemove}
      onRemoveLink={actions.handleDiscussionLinkRemove}
      onLinkDraftChange={actions.setDiscussionLinkDraft}
      onConfirmLink={actions.handleDiscussionLinkConfirm}
    />
  );

  const renderReactionButtons = ({ reaction, onLike, onDislike }) => (
    <>
      <FeedItemCommentActionButton
        label="Me gusta"
        title="Me gusta"
        icon="fa-regular fa-thumbs-up"
        activeIcon="fa-solid fa-thumbs-up"
        count={reaction?.likes ?? 0}
        isActive={reaction?.liked}
        onClick={onLike}
      />
      <FeedItemCommentActionButton
        label="No me gusta"
        title="No me gusta"
        icon="fa-regular fa-thumbs-down"
        activeIcon="fa-solid fa-thumbs-down"
        count={reaction?.dislikes ?? 0}
        isActive={reaction?.disliked}
        onClick={onDislike}
      />
    </>
  );

  const postThreadContextValue = {
    ...derived.commentThreadContextValue,
    renderReactionButtons,
  };

  const containerClassName = [
    styles.postDetail,
    isCompact ? styles.postDetailCompact : "",
    hideHeader ? styles.postDetailNoHeader : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const commentThreadVisibilityProps = shouldRenderContent
    ? {
        visibilityRoot: state.visibilityRootEl,
        visibilityRootRef: visibilityRootRef ?? refs.scrollRef,
        visibilityRootMargin: state.visibilityRootMargin,
        variant: isCompact ? "compact" : "default",
      }
    : {};

  const isActivePost = activeMediaState?.origin === "post";
  const isActivePage = (page, index) => {
    if (activeMediaState?.origin !== "page") return false;
    if (activeMediaState.pageId && page?.id) return page.id === activeMediaState.pageId;
    if (Number.isFinite(activeMediaState.pageIndex)) return index === activeMediaState.pageIndex;
    return false;
  };

  if (!shouldRenderContent) return null;

  const detailPanelContent = (
    <PostProfileProvider onOpenProfile={resolvedOpenProfile}>
      <PostThreadProvider value={postThreadContextValue}>
        <div ref={refs.containerRef} className={`${containerClassName}`.trim()}>
          {!hideHeader ? (
            <FeedDetailHeader
              backButtonAriaLabel={resolvedBackButtonAriaLabel}
              title={resolvedTitle}
              onBack={actions.handleBackClick}
              shouldShowReply={shouldRenderContent && !state.isComposerInView}
              onReply={actions.handleOpenReplyModal}
            />
          ) : null}

          <FeedDetailMeta
            threadNotice={state.threadNotice}
            isThreadNoticeDocked={state.isThreadNoticeDocked}
            threadNoticeBarRef={refs.threadNoticeBarRef}
            onDismiss={actions.handleThreadNoticeDismiss}
          />

          <FeedDetailContentComposer
            scrollRef={refs.scrollRef}
            currentPost={state.currentPost}
            resolvedPost={resolvedPost}
            isCompact={isCompact}
            mergedContentComponentProps={mergedContentComponentProps}
            resolvedShowReputation={resolvedShowReputation}
            resolvedShowPageLabel={resolvedShowPageLabel}
            resolvedAllowDiscussion={resolvedAllowDiscussion}
            resolvedHideConversation={resolvedHideConversation}
            resolvedCommentComposerExtras={resolvedCommentComposerExtras}
            resolvedRenderAfterPost={resolvedRenderAfterPost}
            preparedComments={derived.preparedComments}
            commentThreadVisibilityProps={commentThreadVisibilityProps}
            threadNotice={state.threadNotice}
            onDismissThreadNotice={actions.handleThreadNoticeDismiss}
            onThreadNoticeVisuals={refs.handleThreadNoticeVisuals}
            isDiscussionMode={derived.isDiscussionMode}
            conversationMode={state.conversationMode}
            commentOrder={state.commentOrder}
            postPages={derived.postPages}
            isActivePost={isActivePost}
            isActivePage={isActivePage}
            setActiveItemRef={actions.setActiveItemRef}
            onOpenProfile={resolvedOpenProfile}
            onMiniMediaSelect={actions.handleInlineMediaClick}
            buildInlineMediaItems={derived.buildDetailInlineMediaItems}
            mediaPlaybackState={state.mediaPlaybackState}
            onMediaPlaybackStateChange={actions.updateInlineViewerMediaPlaybackState}
            discussionShortcutProps={derived.discussionShortcutProps}
            handleOpenReplyModal={actions.handleOpenReplyModal}
            currentUserAvatarUrl={derived.currentUserAvatarUrl}
            currentUserInitials={derived.currentUserInitials}
            inlineComposerRef={refs.inlineComposerRef}
            inlineCommentValue={state.inlineCommentValue}
            setInlineCommentValue={actions.setInlineCommentValue}
            composerPlaceholder={derived.composerPlaceholder}
            composerAriaLabel={derived.composerAriaLabel}
            renderDiscussionToolbar={renderDiscussionToolbar}
            isComposerSubmitDisabled={derived.isComposerSubmitDisabled}
            handleInlineCommentSubmit={actions.handleInlineCommentSubmit}
            composerSubmitLabel={derived.composerSubmitLabel}
            onConversationModeToggle={actions.handleConversationModeToggle}
            onCommentOrderChange={actions.handleCommentOrderChange}
            onOpenContributionSection={actions.handleOpenContributionSection}
          />
          <FeedDetailFooter
            hideConversation={resolvedHideConversation}
            isReplyModalOpen={state.isReplyModalOpen}
            onCloseReplyModal={actions.handleCloseReplyModal}
            onReplySubmit={actions.handleReplySubmit}
            post={state.currentPost}
            allowDiscussion={resolvedAllowDiscussion}
            replyModalProps={resolvedReplyModalProps}
          />
          {!disableInlineMediaViewer && state.inlineViewerState.isOpen && state.inlineViewerState.mediaItems.length ? (
            <FeedMediaViewer
              item={state.inlineViewerState.item ?? state.currentPost ?? resolvedPost}
              mediaItems={state.inlineViewerState.mediaItems}
              activeIndex={state.inlineViewerState.activeIndex}
              totalMediaCount={state.inlineViewerState.mediaItems.length}
              showComments={state.inlineViewerState.showComments}
              onClose={actions.handleInlineViewerClose}
              onToggleComments={() =>
                actions.setInlineViewerState((previous) => ({ ...previous, showComments: !previous.showComments }))
              }
              onNext={actions.handleInlineViewerNext}
              onPrevious={actions.handleInlineViewerPrevious}
              onOpenProfile={resolvedOpenProfile}
              mediaPlaybackState={state.mediaPlaybackState}
              onMediaPlaybackStateChange={actions.updateInlineViewerMediaPlaybackState}
              onSelectMedia={actions.handleInlineMediaSelect}
              DetailPanelComponent={resolvedConfig.DetailPanelComponent}
              detailPanelProps={
                resolvedConfig.buildDetailPanelProps?.(state.inlineViewerState.item ?? state.currentPost ?? resolvedPost) ?? {}
              }
              variant="compact"
              activeMediaState={activeMediaState}
              replyModalProps={resolvedReplyModalProps}
            />
          ) : null}
        </div>
      </PostThreadProvider>
    </PostProfileProvider>
  );

  const shouldUseThreeColumnLayout =
    !disableRouteShell &&
    !hideHeader &&
    (/^\/(post|news|opinion)\//.test(location.pathname) ||
      /^\/@[^/]+\/[^/]+\/(news|opinion)\//.test(location.pathname));

  if (!shouldUseThreeColumnLayout) {
    return detailPanelContent;
  }

  const handleNavigate = (label) => {
    if (label === "Perfil") {
      const currentProfile = getProfileByHandle(CURRENT_PROFILE_HANDLE);
      if (currentProfile) {
        resolvedOpenProfile?.(currentProfile);
      }
      return;
    }
    onNavigateSection?.(label);
  };

  return (
    <SidebarActionsProvider
      value={{
        onNavigate: handleNavigate,
        onAddNews: onRequestAddNews,
        onLogout,
      }}
    >
      <PostProfileProvider onOpenProfile={onOpenProfileFromShell ?? resolvedOpenProfile}>
        <div className={`${layoutStyles.page} ${styles.routePage}`.trim()}>
          <div className={`${layoutStyles.layout} ${styles.routeLayout}`.trim()}>
            <NavigationSidebar className={layoutStyles.sidebarRail} />

            <div className={`${layoutStyles.contentRegion} ${threeColumnStyles.threeColumnLayout} ${styles.routeContentArea}`.trim()}>
              <div className={threeColumnStyles.threeColumnMain}>
                <section className={styles.routeMainPanel} aria-label="Detalle de publicación">
                  {detailPanelContent}
                </section>
              </div>

              <aside
                ref={asideRef}
                className={`${threeColumnStyles.threeColumnAside} ${styles.routeAside}`.trim()}
                aria-label="Panel de contexto"
              >
                <div className={threeColumnStyles.threeColumnAsideInner} data-aside-inner>
                  <AsideSearch className={styles.routeAsideSearch} onSubmit={onSubmitGlobalSearch} />
                  <TrendPanel
                    title="Tendencias"
                    titleId="feed-detail-trends-title"
                    items={topExploreTrends}
                    onAction={() => handleNavigate("Explorar")}
                  />
                  <FeaturedSourcesPanel
                    title="Fuentes destacadas"
                    titleId="feed-detail-featured-sources-title"
                    items={featuredSources}
                    headerActionLabel="Ver perfiles"
                    headerActionIcon="fa-solid fa-user-group"
                    onHeaderAction={() => handleNavigate("Siguiendo")}
                    onItemClick={(profile) => resolvedOpenProfile?.(profile)}
                  />
                </div>
              </aside>
            </div>
          </div>
        </div>
      </PostProfileProvider>
    </SidebarActionsProvider>
  );
}

export default FeedDetailPanel;
