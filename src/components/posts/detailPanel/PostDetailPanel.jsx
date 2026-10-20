import { useCallback, useMemo, useRef } from "react";
import styles from "./PostDetailPanel.module.css";
import PostCommentActionButton from "../postPage/parts/PostCommentActionButton/PostCommentActionButton";
import PostDetailHeader from "./parts/PostDetailHeader/PostDetailHeader";
import PostDetailMeta from "./parts/PostDetailMeta/PostDetailMeta";
import PostDetailContentComposer from "./parts/PostDetailContentComposer/PostDetailContentComposer";
import PostDetailFooter from "./parts/PostDetailFooter/PostDetailFooter";
import PostDetailContributionToolbar from "./parts/PostDetailContributionToolbar/PostDetailContributionToolbar";
import { PostMediaViewer } from "../media/PostMediaViewer";
import { usePostProfileAction, PostProfileProvider, } from "@/components/posts/context/PostProfileContext";
import { PostThreadProvider } from "@/components/posts/comments/context/PostThreadContext";
import { createNewsCardConfig } from "../news/newsPostAdapter";
import { deletePostVote, repostPost, votePost } from "@/features/posts/repositories";
import { usePostDetailController } from "./hooks/usePostDetailController";
import { resolveDetailPanelProps } from "./resolveDetailPanelProps";
import { NavigationSidebar } from "../../menus/NavigationSidebar";
import PostDetailAside from "./parts/PostDetailAside/PostDetailAside";
import { SidebarActionsProvider } from "@/components/menus/NavigationSidebar/context/SidebarActionsContext";
import { useSidebarActionsValue } from "@/hooks/useSidebarActionsValue";
import { useAppShell } from "@/application/appShell/context/AppShellContext";
import { getCurrentUser } from "@/features/user/repositories";
import AppThreeColumnScreen from "@/layout/AppThreeColumnScreen";
import { useI18n } from "@/i18n/I18nContext";
import { applyPostEntityMediaContract } from "../postPage/media/normalizeMediaItem";

/**
 * Renders the shared post detail experience for news-like entities.
 *
 * The panel centralizes detail-controller state, conversation context, inline
 * media viewer state, and route-shell composition. Feature screens customize
 * behavior through `config` and panel props instead of forking the detail flow.
 *
 * @param {Object} props
 * @param {string} [props.className=""] Extra class name for embedded rendering.
 * @param {string} [props.title=""] Header title fallback.
 * @param {Function} [props.onBack] Back action for embedded/detail routes.
 * @param {Object} props.item Post item to render.
 * @param {Object} [props.config] Post card/detail adapter config. Its `styles`
 * must provide the required shared `headerClasses` and `avatarClasses`.
 * @param {Function} [props.onCreateComment] Comment creation callback.
 * @param {Function} [props.onNewsUpdate] News mutation callback.
 * @param {Function} [props.onEditNews] News edit callback.
 * @param {Function} [props.onOpenProfile] Profile open override.
 * @returns {JSX.Element|null}
 */
export function PostDetailPanel({
  className = "",
  title = "",
  backButtonAriaLabel = "",
  onBack,
  item,
  config,
  onCreateComment,
  onNewsUpdate,
  onEditNews,
  onOpenProfile,
  contentComponentProps = {},
  visibilityRootRef,
  variant = "default",
  initialConversationMode = "comments",
  initialSelectedCommentId = null,
  autoFocusComposer = false,
  onMediaSelect,
  activeMediaState = null,
  renderAfterNews = null,
  commentComposerExtras = null,
  replyModalProps = null,
  hideHeader = false,
  allowContribution = true,
  showReputation = true,
  hideConversation = false,
  showPageLabel = true,
  entityType,
  disableInlineMediaViewer = false,
  disableRouteShell = false
}) {
  const { t } = useI18n();
  const defaultNewsConfig = useMemo(() => createNewsCardConfig(t), [t]);
  const resolvedConfig = config ?? defaultNewsConfig;
  const resolvedNews = useMemo(
    () => applyPostEntityMediaContract(resolvedConfig.mapItemToNews?.(item) ?? item),
    [resolvedConfig, item]
  );
  const panelProps = resolvedConfig.getPanelProps?.({ item: resolvedNews, news: resolvedNews }) ?? null;

  // Precedence is declared once in `resolveDetailPanelProps` rather than repeated
  // as a `panelProps.X ?? propX ?? defaultX` chain per option.
  const effectivePanelProps = resolveDetailPanelProps({
    panelProps,
    configType: resolvedConfig.type,
    t,
    props: {
      title,
      backButtonAriaLabel,
      allowContribution,
      showReputation,
      hideConversation,
      showPageLabel,
      entityType,
      commentComposerExtras,
      replyModalProps,
      renderAfterNews,
      contentComponentProps,
    },
  });
  const {
    title: resolvedTitle,
    backButtonAriaLabel: resolvedBackButtonAriaLabel,
    allowContribution: resolvedAllowContribution,
    showReputation: resolvedShowReputation,
    hideConversation: resolvedHideConversation,
    showPageLabel: resolvedShowPageLabel,
    entityType: resolvedEntityType,
    commentComposerExtras: resolvedCommentComposerExtras,
    replyModalProps: resolvedReplyModalProps,
    renderAfterNews: resolvedRenderAfterNews,
    contentComponentProps: resolvedContentComponentProps,
  } = effectivePanelProps;

  const isCompact = variant === "compact";

  const activeMediaKey = useMemo(() => {
    if (!activeMediaState?.origin) return null;
    if (activeMediaState.origin === "news") return `news:${resolvedNews?.id ?? "news"}`;
    if (activeMediaState.pageId) return `page:${activeMediaState.pageId}`;
    if (Number.isFinite(activeMediaState.pageIndex)) return `page:index:${activeMediaState.pageIndex}`;
    return null;
  }, [activeMediaState, resolvedNews?.id]);

  const controller = usePostDetailController({
    resolvedNews,
    panelProps: {
      resolvedAllowContribution,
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
    onNewsUpdate,
    onEditNews,
    visibilityRootRef,
  });

  const { state, actions, derived, refs } = controller;
  const contextOpenProfile = usePostProfileAction();
  const resolvedOpenProfile = onOpenProfile ?? contextOpenProfile;
  const asideRef = useRef(null);
  const scrollContainerRef = useRef(null);

  // The detail row used to hardcode the news action list and receive no
  // mutation handlers, so an opinion opened in the panel offered news actions
  // and its optimistic reactions were never persisted. `entityType` is resolved
  // through the adapter config and the reactions are owned here.
  const reactionPostId = state.currentNews?.id ?? resolvedNews?.id ?? resolvedNews?._id;

  const handleVotePostItem = useCallback(
    ({ value }) =>
      votePost({
        entity: state.currentNews ?? resolvedNews,
        entityType: resolvedEntityType,
        postId: reactionPostId,
        value,
      }),
    [resolvedEntityType, reactionPostId, resolvedNews, state.currentNews]
  );

  const handleDeletePostItemVote = useCallback(
    () =>
      deletePostVote({
        entity: state.currentNews ?? resolvedNews,
        entityType: resolvedEntityType,
        postId: reactionPostId,
      }),
    [resolvedEntityType, reactionPostId, resolvedNews, state.currentNews]
  );

  const handleRepostPostItem = useCallback(
    () =>
      repostPost({
        entity: state.currentNews ?? resolvedNews,
        entityType: resolvedEntityType,
        postId: reactionPostId,
      }),
    [resolvedEntityType, reactionPostId, resolvedNews, state.currentNews]
  );

  const {
    onNavigateSection,
    onLogout,
    onRequestAddPost,
    onOpenProfile: onOpenProfileFromShell,
    onSubmitGlobalSearch,
  } = useAppShell();

  const mergedContentComponentProps = {
    variant: resolvedContentComponentProps?.variant ?? (isCompact ? "compact" : "default"),
    ...resolvedContentComponentProps,
    contentActionsProps: {
      ...resolvedContentComponentProps?.contentActionsProps,
      ...derived.contributionShortcutProps,
    },
    showActions: resolvedContentComponentProps?.showActions ?? true,
    showReputation: resolvedContentComponentProps?.showReputation ?? resolvedShowReputation,
    allowContribution: resolvedContentComponentProps?.allowContribution ?? resolvedAllowContribution,
  };

  const shouldRenderContent = Boolean(state.currentNews);

  const renderContributionToolbar = () => (
    <PostDetailContributionToolbar
      contributionIntent={state.contributionIntent}
      contributionAttachments={state.contributionAttachments}
      contributionError={state.contributionError}
      isAddingContributionLink={state.isAddingContributionLink}
      contributionLinkDraft={state.contributionLinkDraft}
      contributionIntentOptions={derived.contributionIntentOptions}
      onIntentChange={actions.setContributionIntent}
      onFileSelect={actions.handleContributionFilesSelected}
      onToggleLinkInput={actions.handleContributionLinkToggle}
      onRemoveMedia={actions.handleContributionMediaRemove}
      onRemoveLink={actions.handleContributionLinkRemove}
      onLinkDraftChange={actions.setContributionLinkDraft}
      onConfirmLink={actions.handleContributionLinkConfirm}
    />
  );

  const renderReactionButtons = ({ reaction, onLike, onDislike }) => (
    <>
      <PostCommentActionButton
        label={t("post.actions.like", {}, "Me gusta")}
        title={t("post.actions.like", {}, "Me gusta")}
        icon="fa-regular fa-thumbs-up"
        activeIcon="fa-solid fa-thumbs-up"
        count={reaction?.likes ?? 0}
        isActive={reaction?.liked}
        onClick={onLike}
      />
      <PostCommentActionButton
        label={t("post.actions.dislike", {}, "No me gusta")}
        title={t("post.actions.dislike", {}, "No me gusta")}
        icon="fa-regular fa-thumbs-down"
        activeIcon="fa-solid fa-thumbs-down"
        count={reaction?.dislikes ?? 0}
        isActive={reaction?.disliked}
        onClick={onDislike}
      />
    </>
  );

  const PostThreadContextValue = {
    ...derived.commentThreadContextValue,
    renderReactionButtons,
  };

  const containerClassName = [
    styles.newsDetail,
    isCompact ? styles.newsDetailCompact : "",
    hideHeader ? styles.newsDetailNoHeader : "",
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

  const isActiveNews = activeMediaState?.origin === "news";
  const isActivePage = (page, index) => {
    if (activeMediaState?.origin !== "page") return false;
    if (activeMediaState.pageId && page?.id) return page.id === activeMediaState.pageId;
    if (Number.isFinite(activeMediaState.pageIndex)) return index === activeMediaState.pageIndex;
    return false;
  };

  const handleNavigate = (label) => {
    if (label === t("nav.items.profile", {}, "Profile")) {
      const currentUser = getCurrentUser();
      if (currentUser) {
        resolvedOpenProfile?.(currentUser);
      }
      return;
    }
    onNavigateSection?.(label);
  };

  const sidebarActions = useSidebarActionsValue({
    onNavigate: handleNavigate,
    onAddPost: onRequestAddPost,
    onLogout,
  });

  if (!shouldRenderContent) return null;

  const detailPanelContent = (
    <PostProfileProvider onOpenProfile={resolvedOpenProfile}>
      <PostThreadProvider value={PostThreadContextValue}>
        <div ref={refs.containerRef} className={`${containerClassName}`.trim()}>
          {!hideHeader ? (
            <PostDetailHeader
              backButtonAriaLabel={resolvedBackButtonAriaLabel}
              title={resolvedTitle}
              onBack={actions.handleBackClick}
              shouldShowReply={shouldRenderContent && !state.isComposerInView}
              onReply={actions.handleOpenReplyModal}
            />
          ) : null}

          <PostDetailMeta
            threadNotice={state.threadNotice}
            isThreadNoticeDocked={state.isThreadNoticeDocked}
            threadNoticeBarRef={refs.threadNoticeBarRef}
            onDismiss={actions.handleThreadNoticeDismiss}
          />

          <PostDetailContentComposer
            scrollRef={refs.scrollRef}
            currentNews={state.currentNews}
            resolvedNews={resolvedNews}
            isCompact={isCompact}
            mergedContentComponentProps={mergedContentComponentProps}
            resolvedShowReputation={resolvedShowReputation}
            resolvedShowPageLabel={resolvedShowPageLabel}
            entityType={resolvedEntityType}
            resolvedAllowContribution={resolvedAllowContribution}
            resolvedHideConversation={resolvedHideConversation}
            resolvedCommentComposerExtras={resolvedCommentComposerExtras}
            resolvedRenderAfterNews={resolvedRenderAfterNews}
            preparedComments={derived.preparedComments}
            parentCommentsPaginationSentinelRef={refs.parentCommentsPaginationSentinelRef}
            repliesPaginationSentinelRef={refs.repliesPaginationSentinelRef}
            commentThreadVisibilityProps={commentThreadVisibilityProps}
            threadNotice={state.threadNotice}
            onDismissThreadNotice={actions.handleThreadNoticeDismiss}
            onThreadNoticeVisuals={refs.handleThreadNoticeVisuals}
            isContributionMode={derived.isContributionMode}
            conversationMode={state.conversationMode}
            commentOrder={state.commentOrder}
            newsPages={derived.newsPages}
            isActiveNews={isActiveNews}
            isActivePage={isActivePage}
            setActiveItemRef={actions.setActiveItemRef}
            onOpenProfile={resolvedOpenProfile}
            onMiniMediaSelect={actions.handleInlineMediaClick}
            buildInlineMediaItems={derived.buildDetailInlineMediaItems}
            mediaPlaybackState={state.mediaPlaybackState}
            onMediaPlaybackStateChange={actions.updateInlineViewerMediaPlaybackState}
            contributionShortcutProps={derived.contributionShortcutProps}
            handleOpenReplyModal={actions.handleOpenReplyModal}
            currentUserAvatarUrl={derived.currentUserAvatarUrl}
            currentUserInitials={derived.currentUserInitials}
            inlineComposerRef={refs.inlineComposerRef}
            inlineCommentValue={state.inlineCommentValue}
            setInlineCommentValue={actions.setInlineCommentValue}
            composerPlaceholder={derived.composerPlaceholder}
            composerAriaLabel={derived.composerAriaLabel}
            renderContributionToolbar={renderContributionToolbar}
            isComposerSubmitDisabled={derived.isComposerSubmitDisabled}
            handleInlineCommentSubmit={actions.handleInlineCommentSubmit}
            composerSubmitLabel={derived.composerSubmitLabel}
            onConversationModeToggle={actions.handleConversationModeToggle}
            onCommentOrderChange={actions.handleCommentOrderChange}
            onOpenContributionSection={actions.handleOpenContributionSection}
            onVotePostItem={handleVotePostItem}
            onDeletePostItemVote={handleDeletePostItemVote}
            onRepostPostItem={handleRepostPostItem}
          />
          <PostDetailFooter
            hideConversation={resolvedHideConversation}
            isReplyModalOpen={state.isReplyModalOpen}
            onCloseReplyModal={actions.handleCloseReplyModal}
            onReplySubmit={actions.handleReplySubmit}
            news={state.currentNews}
            allowContribution={resolvedAllowContribution}
            replyModalProps={resolvedReplyModalProps}
          />
          {!disableInlineMediaViewer && state.inlineViewerState.isOpen && state.inlineViewerState.mediaItems.length ? (
            <PostMediaViewer
              item={state.inlineViewerState.item ?? state.currentNews ?? resolvedNews}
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
                resolvedConfig.buildDetailPanelProps?.(state.inlineViewerState.item ?? state.currentNews ?? resolvedNews) ?? {}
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

  if (disableRouteShell) {
    return detailPanelContent;
  }

  const detailPanelMain = (
            <section className={styles.routeMainPanel} aria-label={t("post.detailSectionLabel", {}, "Post detail")}>
              {detailPanelContent}
            </section>
          )

  const detailPanelAside = (
    <PostDetailAside
      searchClassName={styles.routeAsideSearch}
      onAsideSearchSubmit={onSubmitGlobalSearch}
      onNavigate={handleNavigate}
      onOpenProfile={(profile) => resolvedOpenProfile?.(profile)}
    />
  )

  return (
    <SidebarActionsProvider value={sidebarActions}>
            <PostProfileProvider onOpenProfile={onOpenProfileFromShell ?? resolvedOpenProfile}>
        <AppThreeColumnScreen
          sidebar={<NavigationSidebar />}
          main= {detailPanelMain}
          aside={detailPanelAside}
          scrollContainerRef={scrollContainerRef}
          asideRef={asideRef}
          layoutClassName={styles.routeLayout}
          contentClassName={styles.routeContentArea}
          asideClassName={styles.routeAside}
        />
      </PostProfileProvider>
    </SidebarActionsProvider>
  );
}

export default PostDetailPanel;
