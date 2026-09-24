import FeedDetailBody from "../FeedDetailBody/FeedDetailBody";
import FeedDetailConversationHeader from "../FeedDetailConversationHeader/FeedDetailConversationHeader";
import FeedDetailSection from "../FeedDetailSection/FeedDetailSection";
import FeedDetailCommentComposer from "../FeedDetailCommentComposer/FeedDetailCommentComposer";
import FeedDetailContentBlock from "../FeedDetailContentBlock/FeedDetailContentBlock";
import FeedDetailPagesList from "../FeedDetailPagesList/FeedDetailPagesList";

/**
 * Composes the major content sections of a post detail panel.
 *
 * This part converts controller state into concrete JSX blocks for the body:
 * primary news, optional pages, conversation header, and inline composer.
 *
 * @param {Object} props
 * @returns {JSX.Element}
 */
export default function FeedDetailContentComposer({
  scrollRef,
  currentNews,
  resolvedNews,
  isCompact,
  mergedContentComponentProps,
  resolvedShowReputation,
  resolvedShowPageLabel,
  headerClasses,
  avatarClasses,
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
}) {
  const renderMiniHeader = (targetNews, options = {}) => (
    <FeedDetailSection
      news={targetNews ?? currentNews ?? resolvedNews}
      headerClasses={headerClasses}
      avatarClasses={avatarClasses}
      pageLabel={options.pageLabel ?? null}
      showActions={options.showActions ?? mergedContentComponentProps?.showActions}
      entryIndex={options.entryIndex ?? 0}
      hideTimestampDivider={options.hideTimestampDivider ?? false}
      showReputation={options.resolvedShowReputationRow ?? resolvedShowReputation}
      onOpenProfile={onOpenProfile}
      onMediaSelect={(payload) => onMiniMediaSelect(targetNews, options.entryIndex ?? 0, payload)}
      buildInlineMediaItems={buildInlineMediaItems}
      mediaPlaybackState={mediaPlaybackState}
      onMediaPlaybackStateChange={onMediaPlaybackStateChange}
      isCompact={isCompact}
      contributionShortcutProps={contributionShortcutProps}
      mergedContentComponentProps={mergedContentComponentProps}
      handleOpenReplyModal={handleOpenReplyModal}
      onOpenContributionSection={onOpenContributionSection}
      showMenu={options.showMenu ?? true}
    />
  );

  const newsBlock = (
    <FeedDetailContentBlock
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
    <FeedDetailPagesList
      newsPages={newsPages}
      currentNews={currentNews}
      isActivePage={isActivePage}
      setActiveItemRef={setActiveItemRef}
      renderMiniHeader={renderMiniHeader}
      resolvedShowPageLabel={resolvedShowPageLabel}
    />
  );

  const conversationHeader = (
    <FeedDetailConversationHeader
      allowContribution={resolvedAllowContribution}
      isContributionMode={isContributionMode}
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
      resolvedAllowContribution={resolvedAllowContribution}
      isContributionMode={isContributionMode}
      renderContributionToolbar={renderContributionToolbar}
      resolvedCommentComposerExtras={resolvedCommentComposerExtras}
      isComposerSubmitDisabled={isComposerSubmitDisabled}
      handleInlineCommentSubmit={handleInlineCommentSubmit}
      composerSubmitLabel={composerSubmitLabel}
    />
  );

  return (
    <FeedDetailBody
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
