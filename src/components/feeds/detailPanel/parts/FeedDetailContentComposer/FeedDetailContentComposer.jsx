import FeedDetailBody from "../FeedDetailBody";
import FeedDetailConversationHeader from "../FeedDetailConversationHeader";
import FeedDetailMiniPostSection from "../FeedDetailMiniPostSection";
import FeedDetailCommentComposer from "../FeedDetailCommentComposer";
import FeedDetailPrimaryPostBlock from "../FeedDetailPrimaryPostBlock";
import FeedDetailPagesList from "../FeedDetailPagesList";

export default function FeedDetailContentComposer({
  scrollRef,
  currentPost,
  resolvedPost,
  isCompact,
  mergedContentComponentProps,
  resolvedShowReputation,
  resolvedShowPageLabel,
  resolvedAllowDiscussion,
  resolvedHideConversation,
  resolvedCommentComposerExtras,
  resolvedRenderAfterPost,
  preparedComments,
  commentThreadVisibilityProps,
  threadNotice,
  onDismissThreadNotice,
  onThreadNoticeVisuals,
  isDiscussionMode,
  conversationMode,
  commentOrder,
  postPages,
  isActivePost,
  isActivePage,
  setActiveItemRef,
  onOpenProfile,
  onMiniMediaSelect,
  buildInlineMediaItems,
  mediaPlaybackState,
  onMediaPlaybackStateChange,
  discussionShortcutProps,
  handleOpenReplyModal,
  currentUserAvatarUrl,
  currentUserInitials,
  inlineComposerRef,
  inlineCommentValue,
  setInlineCommentValue,
  composerPlaceholder,
  composerAriaLabel,
  renderDiscussionToolbar,
  isComposerSubmitDisabled,
  handleInlineCommentSubmit,
  composerSubmitLabel,
  onConversationModeToggle,
  onCommentOrderChange,
  onOpenContributionSection,
}) {
  const renderMiniHeader = (targetPost, options = {}) => (
    <FeedDetailMiniPostSection
      post={targetPost ?? currentPost ?? resolvedPost}
      pageLabel={options.pageLabel ?? null}
      showActions={options.showActions ?? mergedContentComponentProps?.showActions}
      entryIndex={options.entryIndex ?? 0}
      hideTimestampDivider={options.hideTimestampDivider ?? false}
      showReputation={options.resolvedShowReputationRow ?? resolvedShowReputation}
      onOpenProfile={onOpenProfile}
      onMediaSelect={(payload) => onMiniMediaSelect(targetPost, options.entryIndex ?? 0, payload)}
      buildInlineMediaItems={buildInlineMediaItems}
      mediaPlaybackState={mediaPlaybackState}
      onMediaPlaybackStateChange={onMediaPlaybackStateChange}
      isCompact={isCompact}
      discussionShortcutProps={discussionShortcutProps}
      mergedContentComponentProps={mergedContentComponentProps}
      handleOpenReplyModal={handleOpenReplyModal}
      onOpenContributionSection={onOpenContributionSection}
      showMenu={options.showMenu ?? true}
    />
  );

  const postBlock = (
    <FeedDetailPrimaryPostBlock
      isActivePost={isActivePost}
      setActiveItemRef={setActiveItemRef}
      renderMiniHeader={renderMiniHeader}
      currentPost={currentPost}
      resolvedPost={resolvedPost}
      resolvedShowPageLabel={resolvedShowPageLabel}
      mergedContentComponentProps={mergedContentComponentProps}
    />
  );

  const pages = (
    <FeedDetailPagesList
      postPages={postPages}
      currentPost={currentPost}
      isActivePage={isActivePage}
      setActiveItemRef={setActiveItemRef}
      renderMiniHeader={renderMiniHeader}
      resolvedShowPageLabel={resolvedShowPageLabel}
    />
  );

  const conversationHeader = (
    <FeedDetailConversationHeader
      allowDiscussion={resolvedAllowDiscussion}
      isDiscussionMode={isDiscussionMode}
      commentOrder={commentOrder}
      onConversationModeToggle={onConversationModeToggle}
      onCommentOrderChange={onCommentOrderChange}
    />
  );

  const commentComposer = (
    <FeedDetailCommentComposer
      currentUserAvatarUrl={currentUserAvatarUrl}
      currentUserInitials={currentUserInitials}
      inlineComposerRef={inlineComposerRef}
      inlineCommentValue={inlineCommentValue}
      setInlineCommentValue={setInlineCommentValue}
      composerPlaceholder={composerPlaceholder}
      composerAriaLabel={composerAriaLabel}
      resolvedAllowDiscussion={resolvedAllowDiscussion}
      isDiscussionMode={isDiscussionMode}
      renderDiscussionToolbar={renderDiscussionToolbar}
      resolvedCommentComposerExtras={resolvedCommentComposerExtras}
      isComposerSubmitDisabled={isComposerSubmitDisabled}
      handleInlineCommentSubmit={handleInlineCommentSubmit}
      composerSubmitLabel={composerSubmitLabel}
    />
  );

  return (
    <FeedDetailBody
      scrollRef={scrollRef}
      postBlock={postBlock}
      afterPost={
        resolvedRenderAfterPost
          ? typeof resolvedRenderAfterPost === "function"
            ? resolvedRenderAfterPost({ post: currentPost ?? resolvedPost })
            : resolvedRenderAfterPost
          : null
      }
      pages={pages}
      hideConversation={resolvedHideConversation}
      conversationHeader={conversationHeader}
      commentComposer={commentComposer}
      preparedComments={preparedComments}
      commentThreadVisibilityProps={commentThreadVisibilityProps}
      threadNotice={threadNotice}
      onDismissThreadNotice={onDismissThreadNotice}
      onThreadNoticeVisuals={onThreadNoticeVisuals}
      isDiscussionMode={isDiscussionMode}
      conversationMode={conversationMode}
    />
  );
}
