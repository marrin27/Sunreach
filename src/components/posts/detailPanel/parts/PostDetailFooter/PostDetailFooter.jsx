import ReplyModal from "../../../replyModal/ReplyModal";

/**
 * Hosts the reply modal for post detail conversations.
 *
 * The footer returns nothing for read-only/detail variants that hide
 * conversation UI, keeping modal ownership tied to the conversation surface.
 *
 * @param {Object} props
 * @returns {JSX.Element|null}
 */
export default function PostDetailFooter({
  hideConversation,
  isReplyModalOpen,
  onCloseReplyModal,
  onReplySubmit,
  news,
  allowContribution,
  replyModalProps,
}) {
  if (hideConversation) {
    return null;
  }

  return (
    <ReplyModal
      isOpen={isReplyModalOpen}
      onClose={onCloseReplyModal}
      onSubmit={onReplySubmit}
      news={news}
      allowContribution={allowContribution}
      {...(replyModalProps ?? {})}
    />
  );
}
