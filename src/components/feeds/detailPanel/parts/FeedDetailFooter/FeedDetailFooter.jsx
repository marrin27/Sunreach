import ReplyModal from "../../../replyModal/ReplyModal";

export default function FeedDetailFooter({
  hideConversation,
  isReplyModalOpen,
  onCloseReplyModal,
  onReplySubmit,
  news,
  allowDiscussion,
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
      allowDiscussion={allowDiscussion}
      {...(replyModalProps ?? {})}
    />
  );
}
