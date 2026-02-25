import { useMemo } from "react";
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

  return (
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
            commentOrder={state.commentOrder}
            postPages={derived.postPages}
            isActivePost={isActivePost}
            isActivePage={isActivePage}
            setActiveItemRef={actions.setActiveItemRef}
            onOpenProfile={resolvedOpenProfile}
            onMiniMediaSelect={actions.handleInlineMediaClick}
            buildInlineMediaItems={derived.buildDetailInlineMediaItems}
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
          {state.inlineViewerState.isOpen && state.inlineViewerState.mediaItems.length ? (
            <FeedMediaViewer
              item={state.inlineViewerState.item ?? state.currentPost ?? resolvedPost}
              mediaItems={state.inlineViewerState.mediaItems}
              activeIndex={state.inlineViewerState.activeIndex}
              totalMediaCount={state.inlineViewerState.mediaItems.length}
              showComments={state.inlineViewerState.showComments}
              onClose={() =>
                actions.setInlineViewerState((previous) => ({ ...previous, isOpen: false, showComments: false }))
              }
              onToggleComments={() =>
                actions.setInlineViewerState((previous) => ({ ...previous, showComments: !previous.showComments }))
              }
              onNext={() =>
                actions.setInlineViewerState((previous) => ({
                  ...previous,
                  activeIndex: (previous.activeIndex + 1) % previous.mediaItems.length,
                }))
              }
              onPrevious={() =>
                actions.setInlineViewerState((previous) => ({
                  ...previous,
                  activeIndex: (previous.activeIndex - 1 + previous.mediaItems.length) % previous.mediaItems.length,
                }))
              }
              onOpenProfile={resolvedOpenProfile}
              mediaPlaybackState={state.inlineViewerState.mediaPlaybackState}
              onMediaPlaybackStateChange={(mediaId, payload) => {
                if (!mediaId) return;
                actions.setInlineViewerState((previous) => ({
                  ...previous,
                  mediaPlaybackState: {
                    ...previous.mediaPlaybackState,
                    [mediaId]: {
                      ...(previous.mediaPlaybackState?.[mediaId] || { time: 0, isPlaying: false }),
                      ...payload,
                    },
                  },
                }));
              }}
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
}

export default FeedDetailPanel;
