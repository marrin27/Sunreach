import ReplyModal from "../../../replyModal/ReplyModal";

export default function FeedDetailFooter({
  hideConversation,
  isReplyModalOpen,
  onCloseReplyModal,
  onReplySubmit,
  post,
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
      post={post}
      allowDiscussion={allowDiscussion}
      {...(replyModalProps ?? {})}
    />
  );
}
