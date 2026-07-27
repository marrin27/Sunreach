import { useMemo, useRef } from "react";
import styles from "./FeedDetailPanel.module.css";
import FeedItemCommentActionButton from "../comments/parts/FeedItemCommentActionButton/FeedItemCommentActionButton";
import FeedDetailHeader from "./parts/FeedDetailHeader/FeedDetailHeader";
import FeedDetailMeta from "./parts/FeedDetailMeta/FeedDetailMeta";
import FeedDetailContentComposer from "./parts/FeedDetailContentComposer/FeedDetailContentComposer";
import FeedDetailFooter from "./parts/FeedDetailFooter/FeedDetailFooter";
import FeedDetailDiscussionToolbar from "./parts/FeedDetailDiscussionToolbar/FeedDetailDiscussionToolbar";
import { FeedMediaViewer } from "../media/FeedMediaViewer";
import { NewsProfileProvider, useNewsProfileAction } from "@/components/feeds/profileActions/NewsProfileContext";
import { FeedThreadProvider } from "@/components/feeds/comments/context/FeedThreadContext";
import { createNewsCardConfig } from "../news/newsFeedAdapter";
import { useFeedDetailController } from "./hooks/useFeedDetailController";
import { NavigationSidebar } from "../../menus/NavigationSidebar";
import AsideSearch from "../../aside/AsideSearch";
import FeaturedSourcesPanel from "../../aside/FeaturedSourcesPanel";
import { TrendPanel } from "../../aside/TrendPanel";
import { SidebarActionsProvider } from "@/components/menus/NavigationSidebar/context/SidebarActionsContext";
import { useAppShell } from "@/application/appShell/context/AppShellContext";
import { CURRENT_USER_HANDLE } from "@/features/user/repositories";
import { getUserByHandle } from "../../../features/user/repositories/selectors";
import { getExploreParaTiTopTrends } from "../../../features/explore/repositories/explore.repository";
import AppThreeColumnScreen from "../../../layout/AppThreeColumnScreen";
import { useI18n } from "@/i18n/I18nContext";
import { applyFeedEntityMediaContract } from "../shared/media/normalizeMediaItem";

/**
 * Renders the shared feed detail experience for news-like entities.
 *
 * The panel centralizes detail-controller state, conversation context, inline
 * media viewer state, and route-shell composition. Feature screens customize
 * behavior through `config` and panel props instead of forking the detail flow.
 *
 * @param {Object} props
 * @param {string} [props.className=""] Extra class name for embedded rendering.
 * @param {string} [props.title=""] Header title fallback.
 * @param {Function} [props.onBack] Back action for embedded/detail routes.
 * @param {Object} props.item Feed item to render.
 * @param {Object} [props.config] Feed card/detail adapter config.
 * @param {Function} [props.onCreateComment] Comment creation callback.
 * @param {Function} [props.onNewsUpdate] News mutation callback.
 * @param {Function} [props.onEditNews] News edit callback.
 * @param {Function} [props.onOpenProfile] Profile open override.
 * @returns {JSX.Element|null}
 */
export function FeedDetailPanel({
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
  initialConversationMode = "comentarios",
  initialSelectedCommentId = null,
  autoFocusComposer = false,
  onMediaSelect,
  activeMediaState = null,
  renderAfterNews = null,
  commentComposerExtras = null,
  replyModalProps = null,
  hideHeader = false,
  allowDiscussion = true,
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
    ?? t("aria.backButton", {}, "Volver a la vista anterior");
  const resolvedAllowDiscussion = panelProps.allowDiscussion ?? allowDiscussion;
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
    onNewsUpdate,
    onEditNews,
    visibilityRootRef,
  });

  const { state, actions, derived, refs } = controller;
  const contextOpenProfile = useNewsProfileAction();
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
  const topExploreTrends = useMemo(() => getExploreParaTiTopTrends(), []);
  const featuredSources = useMemo(
    () =>
      ["@BilbaoVigilante", "@SevillaMueve", "@RadioCosta"]
        .map((handle) => getUserByHandle(handle))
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

  const shouldRenderContent = Boolean(state.currentNews);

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
        label={t("feed.actions.like", {}, "Me gusta")}
        title={t("feed.actions.like", {}, "Me gusta")}
        icon="fa-regular fa-thumbs-up"
        activeIcon="fa-solid fa-thumbs-up"
        count={reaction?.likes ?? 0}
        isActive={reaction?.liked}
        onClick={onLike}
      />
      <FeedItemCommentActionButton
        label={t("feed.actions.dislike", {}, "No me gusta")}
        title={t("feed.actions.dislike", {}, "No me gusta")}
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
    <NewsProfileProvider onOpenProfile={resolvedOpenProfile}>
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
            resolvedAllowDiscussion={resolvedAllowDiscussion}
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
            isDiscussionMode={derived.isDiscussionMode}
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
            news={state.currentNews}
            allowDiscussion={resolvedAllowDiscussion}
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
    </NewsProfileProvider>
  );

  if (disableRouteShell) {
    return detailPanelContent;
  }

  const handleNavigate = (label) => {
    if (label === t("nav.items.profile", {}, "Perfil")) {
      const currentUser = getUserByHandle(CURRENT_USER_HANDLE);
      if (currentUser) {
        resolvedOpenProfile?.(currentUser);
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
      <NewsProfileProvider onOpenProfile={onOpenProfileFromShell ?? resolvedOpenProfile}>
        <AppThreeColumnScreen
          sidebar={<NavigationSidebar />}
          main={(
            <section className={styles.routeMainPanel} aria-label={t("feed.detailSectionLabel", {}, "Detalle de publicación")}>
              {detailPanelContent}
            </section>
          )}
          aside={(
            <>
              <AsideSearch className={styles.routeAsideSearch} onSubmit={onSubmitGlobalSearch} />
              <TrendPanel
                title={t("feed.trendsTitle", {}, "Tendencias")}
                titleId="feed-detail-trends-title"
                items={topExploreTrends}
                onAction={() => handleNavigate(t("nav.items.explore", {}, "Explorar"))}
              />
              <FeaturedSourcesPanel
                title={t("feed.featuredSourcesTitle", {}, "Fuentes destacadas")}
                titleId="feed-detail-featured-sources-title"
                items={featuredSources}
                headerActionLabel={t("search.people", {}, "Ver perfiles")}
                headerActionIcon="fa-solid fa-user-group"
                onHeaderAction={() => handleNavigate(t("nav.items.following", {}, "Siguiendo"))}
                onItemClick={(profile) => resolvedOpenProfile?.(profile)}
              />
            </>
          )}
          scrollContainerRef={scrollContainerRef}
          asideRef={asideRef}
          pageClassName={styles.routePage}
          layoutClassName={styles.routeLayout}
          contentClassName={styles.routeContentArea}
          asideClassName={styles.routeAside}
        />
      </NewsProfileProvider>
    </SidebarActionsProvider>
  );
}

export default FeedDetailPanel;
