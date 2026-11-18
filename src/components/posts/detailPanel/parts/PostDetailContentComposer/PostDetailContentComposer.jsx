import PostDetailBody from "../PostDetailBody/PostDetailBody";
import PostDetailConversationHeader from "../PostDetailConversationHeader/PostDetailConversationHeader";
import PostDetailRow from "../PostDetailRow/PostDetailRow";
import PostDetailCommentComposer from "../PostDetailCommentComposer/PostDetailCommentComposer";
import PostDetailContentBlock from "../PostDetailContentBlock/PostDetailContentBlock";
import PostDetailPagesList from "../PostDetailPagesList/PostDetailPagesList";
import { isMockApiMode } from "@/api/httpClient";

/**
 * Composes the major content sections of a post detail panel.
 *
 * This part converts controller state into concrete JSX blocks for the body:
 * primary post, optional pages, conversation header, and inline composer.
 *
 * Page ordinals are not derived here. Each row is told which page it is via
 * `ordinal`, and `PostDetailRow` owns the label rule, so the primary row and the
 * page rows cannot disagree about the page total or their own position.
 *
 * @param {Object} props
 * @returns {JSX.Element}
 */
export default function PostDetailContentComposer({
  scrollRef,
  currentNews,
  resolvedNews,
  isCompact,
  mergedContentComponentProps,
  resolvedShowReputation,
  resolvedShowPageLabel,
  entityType,
  resolvedAllowContribution,
  resolvedHideConversation,
  resolvedCommentComposerExtras,
  resolvedRenderAfterNews,
  preparedComments,
  parentCommentsPaginationSentinelRef,
  repliesPaginationSentinelRef,
  commentThreadVisibilityProps,
  threadNotice,
  onDismissThreadNotice,
  onThreadNoticeVisuals,
  isContributionMode,
  conversationMode,
  commentOrder,
  newsPages,
  isActiveNews,
  isActivePage,
  setActiveItemRef,
  onOpenProfile,
  onMiniMediaSelect,
  buildInlineMediaItems,
  mediaPlaybackState,
  onMediaPlaybackStateChange,
  contributionShortcutProps,
  handleOpenReplyModal,
  currentUserAvatarUrl,
  currentUserInitials,
  inlineComposerRef,
  inlineCommentValue,
  setInlineCommentValue,
  composerPlaceholder,
  composerAriaLabel,
  renderContributionToolbar,
  isComposerSubmitDisabled,
  handleInlineCommentSubmit,
  composerSubmitLabel,
  onConversationModeToggle,
  onCommentOrderChange,
  onOpenContributionSection,
  onVotePostItem,
  onDeletePostItemVote,
  onRepostPostItem,
}) {
  const renderMiniHeader = (targetNews, options = {}) => (
    <PostDetailRow
      news={targetNews ?? currentNews ?? resolvedNews}
      entityType={options.entityType ?? entityType}
      ordinal={options.ordinal ?? 1}
      showPageLabel={options.showPageLabel ?? true}
      entryIndex={options.entryIndex ?? 0}
      showActions={options.showActions ?? mergedContentComponentProps?.showActions}
      showReputation={options.showReputation ?? resolvedShowReputation}
      showMenu={options.showMenu ?? true}
      onOpenProfile={onOpenProfile}
      onMediaSelect={(payload) =>
        onMiniMediaSelect(targetNews, options.entryIndex ?? 0, payload)
      }
      buildInlineMediaItems={buildInlineMediaItems}
      mediaPlaybackState={mediaPlaybackState}
      onMediaPlaybackStateChange={onMediaPlaybackStateChange}
      isCompact={isCompact}
      contributionShortcutProps={contributionShortcutProps}
      contentComponentProps={mergedContentComponentProps}
      handleOpenReplyModal={handleOpenReplyModal}
      onOpenContributionSection={onOpenContributionSection}
      onVotePostItem={onVotePostItem}
      onDeletePostItemVote={onDeletePostItemVote}
      onRepostPostItem={onRepostPostItem}
    />
  );

  const newsBlock = (
    <PostDetailContentBlock
      isActiveNews={isActiveNews}
      setActiveItemRef={setActiveItemRef}
      renderMiniHeader={renderMiniHeader}
      currentNews={currentNews}
      resolvedNews={resolvedNews}
      resolvedShowPageLabel={resolvedShowPageLabel}
      mergedContentComponentProps={mergedContentComponentProps}
    />
  );

  const pages = (
    <PostDetailPagesList
      newsPages={newsPages}
      currentNews={currentNews}
      isActivePage={isActivePage}
      setActiveItemRef={setActiveItemRef}
      renderMiniHeader={renderMiniHeader}
      resolvedShowPageLabel={resolvedShowPageLabel}
    />
  );

  const conversationHeader = (
    <PostDetailConversationHeader
      allowContribution={resolvedAllowContribution}
      isContributionMode={isContributionMode}
      commentOrder={commentOrder}
      onConversationModeToggle={onConversationModeToggle}
      onCommentOrderChange={onCommentOrderChange}
    />
  );

  // Comment creation has no backend endpoint in v0, so the composer is only
  // offered in mock mode instead of accepting text that cannot be published.
  const commentComposer = isMockApiMode("post-comments") ? (
    <PostDetailCommentComposer
      currentUserAvatarUrl={currentUserAvatarUrl}
      currentUserInitials={currentUserInitials}
      inlineComposerRef={inlineComposerRef}
      inlineCommentValue={inlineCommentValue}
      setInlineCommentValue={setInlineCommentValue}
      composerPlaceholder={composerPlaceholder}
      composerAriaLabel={composerAriaLabel}
      resolvedAllowContribution={resolvedAllowContribution}
      isContributionMode={isContributionMode}
      renderContributionToolbar={renderContributionToolbar}
      resolvedCommentComposerExtras={resolvedCommentComposerExtras}
      isComposerSubmitDisabled={isComposerSubmitDisabled}
      handleInlineCommentSubmit={handleInlineCommentSubmit}
      composerSubmitLabel={composerSubmitLabel}
    />
  ) : null;

  return (
    <PostDetailBody
      scrollRef={scrollRef}
      newsBlock={newsBlock}
      afterNews={
        resolvedRenderAfterNews
          ? typeof resolvedRenderAfterNews === "function"
            ? resolvedRenderAfterNews({ news: currentNews ?? resolvedNews })
            : resolvedRenderAfterNews
          : null
      }
      pages={pages}
      hideConversation={resolvedHideConversation}
      conversationHeader={conversationHeader}
      commentComposer={commentComposer}
      preparedComments={preparedComments}
      parentCommentsPaginationSentinelRef={parentCommentsPaginationSentinelRef}
      repliesPaginationSentinelRef={repliesPaginationSentinelRef}
      commentThreadVisibilityProps={commentThreadVisibilityProps}
      threadNotice={threadNotice}
      onDismissThreadNotice={onDismissThreadNotice}
      onThreadNoticeVisuals={onThreadNoticeVisuals}
      isContributionMode={isContributionMode}
      conversationMode={conversationMode}
    />
  );
}
