import { useMemo } from "react";
import styles from "./FeedDetailPanel.module.css";
import FeedItemCommentActionButton from "../comments/parts/FeedItemCommentActionButton";
import FeedDetailHeader from "./parts/FeedDetailHeader";
import FeedDetailMeta from "./parts/FeedDetailMeta";
import FeedDetailBody from "./parts/FeedDetailBody";
import FeedDetailFooter from "./parts/FeedDetailFooter";
import FeedDetailConversationHeader from "./parts/FeedDetailConversationHeader";
import FeedDetailMiniPostSection from "./parts/FeedDetailMiniPostSection";
import FeedDetailCommentComposer from "./parts/FeedDetailCommentComposer";
import FeedDetailDiscussionToolbar from "./parts/FeedDetailDiscussionToolbar";
import FeedDetailPrimaryPostBlock from "./parts/FeedDetailPrimaryPostBlock";
import FeedDetailPagesList from "./parts/FeedDetailPagesList";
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
    selectedCommentId: state.selectedCommentId,
    selectedComment: derived.selectedComment,
    selectedReplies: derived.selectedReplies,
    onSelectComment: actions.handleCommentSelect,
    onReplySelect: actions.handleReplyTargetSelect,
    commentReactions: state.commentReactions,
    replyReactions: state.replyReactions,
    onCommentLike: (commentId) => actions.toggleCommentReaction(commentId, "like"),
    onCommentDislike: (commentId) => actions.toggleCommentReaction(commentId, "dislike"),
    onReplyLike: (commentId, replyId) => actions.toggleReplyReaction(commentId, replyId, "like"),
    onReplyDislike: (commentId, replyId) => actions.toggleReplyReaction(commentId, replyId, "dislike"),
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

  const conversationHeader = (
    <FeedDetailConversationHeader
      allowDiscussion={resolvedAllowDiscussion}
      isDiscussionMode={derived.isDiscussionMode}
      commentOrder={state.commentOrder}
      onConversationModeToggle={actions.handleConversationModeToggle}
      onCommentOrderChange={actions.handleCommentOrderChange}
    />
  );

  const renderMiniHeader = (targetPost, options = {}) => (
    <FeedDetailMiniPostSection
      post={targetPost ?? state.currentPost ?? resolvedPost}
      pageLabel={options.pageLabel ?? null}
      showActions={options.showActions ?? mergedContentComponentProps?.showActions}
      entryIndex={options.entryIndex ?? 0}
      hideTimestampDivider={options.hideTimestampDivider ?? false}
      showReputation={options.resolvedShowReputationRow ?? resolvedShowReputation}
      onOpenProfile={resolvedOpenProfile}
      onMediaSelect={(payload) => actions.handleInlineMediaClick(targetPost, options.entryIndex ?? 0, payload)}
      buildInlineMediaItems={derived.buildDetailInlineMediaItems}
      isCompact={isCompact}
      discussionShortcutProps={derived.discussionShortcutProps}
      mergedContentComponentProps={mergedContentComponentProps}
      handleOpenReplyModal={actions.handleOpenReplyModal}
    />
  );

  const commentComposer = (
    <FeedDetailCommentComposer
      currentUserAvatarUrl={derived.currentUserAvatarUrl}
      currentUserInitials={derived.currentUserInitials}
      inlineComposerRef={refs.inlineComposerRef}
      inlineCommentValue={state.inlineCommentValue}
      setInlineCommentValue={actions.setInlineCommentValue}
      composerPlaceholder={derived.composerPlaceholder}
      composerAriaLabel={derived.composerAriaLabel}
      resolvedAllowDiscussion={resolvedAllowDiscussion}
      isDiscussionMode={derived.isDiscussionMode}
      renderDiscussionToolbar={renderDiscussionToolbar}
      resolvedCommentComposerExtras={resolvedCommentComposerExtras}
      isComposerSubmitDisabled={derived.isComposerSubmitDisabled}
      handleInlineCommentSubmit={actions.handleInlineCommentSubmit}
      composerSubmitLabel={derived.composerSubmitLabel}
    />
  );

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

          <FeedDetailBody
            scrollRef={refs.scrollRef}
            postBlock={(
              <FeedDetailPrimaryPostBlock
                isActivePost={isActivePost}
                setActiveItemRef={actions.setActiveItemRef}
                renderMiniHeader={renderMiniHeader}
                currentPost={state.currentPost}
                resolvedPost={resolvedPost}
                resolvedShowPageLabel={resolvedShowPageLabel}
                mergedContentComponentProps={mergedContentComponentProps}
              />
            )}
            afterPost={
              resolvedRenderAfterPost
                ? typeof resolvedRenderAfterPost === "function"
                  ? resolvedRenderAfterPost({ post: state.currentPost ?? resolvedPost })
                  : resolvedRenderAfterPost
                : null
            }
            pages={
              <FeedDetailPagesList
                postPages={derived.postPages}
                currentPost={state.currentPost}
                isActivePage={isActivePage}
                setActiveItemRef={actions.setActiveItemRef}
                renderMiniHeader={renderMiniHeader}
                resolvedShowPageLabel={resolvedShowPageLabel}
              />
            }
            hideConversation={resolvedHideConversation}
            conversationHeader={conversationHeader}
            commentComposer={commentComposer}
            preparedComments={derived.preparedComments}
            commentThreadVisibilityProps={commentThreadVisibilityProps}
            threadNotice={state.threadNotice}
            onDismissThreadNotice={actions.handleThreadNoticeDismiss}
            onThreadNoticeVisuals={refs.handleThreadNoticeVisuals}
            isDiscussionMode={derived.isDiscussionMode}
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
