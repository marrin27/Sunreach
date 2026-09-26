import { useMemo, useRef } from "react";
import styles from "./PostDetailPanel.module.css";
import FeedCommentActionButton from "../comments/parts/PostCommentActionButton/PostCommentActionButton";
import FeedDetailHeader from "./parts/PostDetailHeader/PostDetailHeader";
import FeedDetailMeta from "./parts/PostDetailMeta/PostDetailMeta";
import FeedDetailContentComposer from "./parts/PostDetailContentComposer/PostDetailContentComposer";
import FeedDetailFooter from "./parts/PostDetailFooter/PostDetailFooter";
import FeedDetailContributionToolbar from "./parts/PostDetailContributionToolbar/PostDetailContributionToolbar";
import { FeedMediaViewer } from "../media/PostMediaViewer";
import { useFeedProfileAction, FeedProfileProvider, } from "@/components/posts/shared/context/PostProfileContext";
import { FeedThreadProvider } from "@/components/posts/comments/context/PostThreadContext";
import { createNewsCardConfig } from "../news/newsPostAdapter";
import { useFeedDetailController } from "./hooks/usePostDetailController";
import { NavigationSidebar } from "../../menus/NavigationSidebar";
import FeedDetailAside from "./parts/PostDetailAside/PostDetailAside";
import { SidebarActionsProvider } from "@/components/menus/NavigationSidebar/context/SidebarActionsContext";
import { useAppShell } from "@/application/appShell/context/AppShellContext";
import { getCurrentUser } from "@/features/user/repositories";
import AppThreeColumnScreen from "@/layout/AppThreeColumnScreen";
import { useI18n } from "@/i18n/I18nContext";
import { applyFeedEntityMediaContract } from "../shared/media/normalizeMediaItem";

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
  disableInlineMediaViewer = false,
  disableRouteShell = false
}) {
  const { t } = useI18n();
  const defaultNewsConfig = useMemo(() => createNewsCardConfig(t), [t]);
  const resolvedConfig = config ?? defaultNewsConfig;
const resolvedNews = useMemo(
  () => applyFeedEntityMediaContract(resolvedConfig.mapItemToNews?.(item) ?? item),
  [resolvedConfig, item]
);
  const panelProps = resolvedConfig.getPanelProps?.({ item: resolvedNews, news: resolvedNews }) ?? {};
  // Adapter panel props are resolved once here so downstream parts receive a
  // simple normalized contract instead of repeating config precedence checks.
  const resolvedTitle = panelProps.title ?? title ?? t("explore.newsTitle", {}, "Noticia");
  const resolvedBackButtonAriaLabel = panelProps.backButtonAriaLabel
    ?? backButtonAriaLabel
    ?? t("aria.backButton", {}, "Back to previous view");
  const resolvedAllowContribution = panelProps.allowContribution ?? allowContribution;
  const resolvedShowReputation = panelProps.showReputation ?? showReputation;
  const resolvedHideConversation = panelProps.hideConversation ?? hideConversation;
  const resolvedShowPageLabel = panelProps.showPageLabel ?? showPageLabel;
  const resolvedCommentComposerExtras = panelProps.commentComposerExtras ?? commentComposerExtras;
  const resolvedReplyModalProps = panelProps.replyModalProps ?? replyModalProps;
  const resolvedRenderAfterNews = panelProps.renderAfterNews ?? renderAfterNews;
  const resolvedContentComponentProps = {
    ...contentComponentProps,
    ...(panelProps.contentComponentProps ?? {}),
  };
  const isCompact = variant === "compact";

  const activeMediaKey = useMemo(() => {
    if (!activeMediaState?.origin) return null;
    if (activeMediaState.origin === "news") return `news:${resolvedNews?.id ?? "news"}`;
    if (activeMediaState.pageId) return `page:${activeMediaState.pageId}`;
    if (Number.isFinite(activeMediaState.pageIndex)) return `page:index:${activeMediaState.pageIndex}`;
    return null;
  }, [activeMediaState, resolvedNews?.id]);

  const controller = useFeedDetailController({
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
const contextOpenProfile = useFeedProfileAction();
  const resolvedOpenProfile = onOpenProfile ?? contextOpenProfile;
  const asideRef = useRef(null);
  const scrollContainerRef = useRef(null);
  const {
    onNavigateSection,
    onLogout,
    onRequestAddNews,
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
    <FeedDetailContributionToolbar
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
      <FeedCommentActionButton
        label={t("post.actions.like", {}, "Me gusta")}
        title={t("post.actions.like", {}, "Me gusta")}
        icon="fa-regular fa-thumbs-up"
        activeIcon="fa-solid fa-thumbs-up"
        count={reaction?.likes ?? 0}
        isActive={reaction?.liked}
        onClick={onLike}
      />
      <FeedCommentActionButton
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

  const FeedThreadContextValue = {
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

  if (!shouldRenderContent) return null;

  const detailPanelContent = (
    <FeedProfileProvider onOpenProfile={resolvedOpenProfile}>
      <FeedThreadProvider value={FeedThreadContextValue}>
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
            currentNews={state.currentNews}
            resolvedNews={resolvedNews}
            isCompact={isCompact}
            mergedContentComponentProps={mergedContentComponentProps}
            resolvedShowReputation={resolvedShowReputation}
            resolvedShowPageLabel={resolvedShowPageLabel}
            headerClasses={resolvedConfig.styles.headerClasses}
            avatarClasses={resolvedConfig.styles.avatarClasses}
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
          />
          <FeedDetailFooter
            hideConversation={resolvedHideConversation}
            isReplyModalOpen={state.isReplyModalOpen}
            onCloseReplyModal={actions.handleCloseReplyModal}
            onReplySubmit={actions.handleReplySubmit}
            news={state.currentNews}
            allowContribution={resolvedAllowContribution}
            replyModalProps={resolvedReplyModalProps}
          />
          {!disableInlineMediaViewer && state.inlineViewerState.isOpen && state.inlineViewerState.mediaItems.length ? (
            <FeedMediaViewer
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
      </FeedThreadProvider>
    </FeedProfileProvider>
  );

  if (disableRouteShell) {
    return detailPanelContent;
  }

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

  const detailPanelMain = (
            <section className={styles.routeMainPanel} aria-label={t("post.detailSectionLabel", {}, "Post detail")}>
              {detailPanelContent}
            </section>
          )

  const detailPanelAside = (
    <FeedDetailAside
      searchClassName={styles.routeAsideSearch}
      onAsideSearchSubmit={onSubmitGlobalSearch}
      onNavigate={handleNavigate}
      onOpenProfile={(profile) => resolvedOpenProfile?.(profile)}
    />
  )

  return (
    <SidebarActionsProvider
      value={{
        onNavigate: handleNavigate,
        onAddNews: onRequestAddNews,
        onLogout,
      }}
    >
            <FeedProfileProvider onOpenProfile={onOpenProfileFromShell ?? resolvedOpenProfile}>
        <AppThreeColumnScreen
          sidebar={<NavigationSidebar />}
          main= {detailPanelMain}
          aside={detailPanelAside}
          scrollContainerRef={scrollContainerRef}
          asideRef={asideRef}
          pageClassName={styles.routePage}
          layoutClassName={styles.routeLayout}
          contentClassName={styles.routeContentArea}
          asideClassName={styles.routeAside}
        />
      </FeedProfileProvider>
    </SidebarActionsProvider>
  );
}

export default PostDetailPanel;
