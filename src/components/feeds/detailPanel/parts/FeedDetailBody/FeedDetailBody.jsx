import { useEffect, useRef } from "react";
import FeedItemComments from "../../../comments/FeedItemComments";
import styles from "./FeedDetailBody.module.css";

export default function FeedDetailBody({
  scrollRef,
  postBlock,
  afterPost,
  pages,
  hideConversation,
  conversationHeader,
  commentComposer,
  preparedComments,
  commentThreadVisibilityProps,
  threadNotice,
  onDismissThreadNotice,
  onThreadNoticeVisuals,
  isDiscussionMode,
  conversationMode,
}) {
  const contributionsSectionRef = useRef(null);

  useEffect(() => {
    if (conversationMode !== "discursion") return;
    contributionsSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [conversationMode]);

  return (
    <div className={styles.postDetailContent}>
      <div ref={scrollRef} className={styles.postDetailScroll}>
        {postBlock}
        {afterPost}
        {pages}
        {!hideConversation ? (
          <div ref={contributionsSectionRef} className={styles.postDetailComments}>
            {conversationHeader}
            {commentComposer}
            {preparedComments.length ? (
              <FeedItemComments
                comments={preparedComments}
                {...commentThreadVisibilityProps}
                threadNotice={threadNotice}
                onDismissThreadNotice={onDismissThreadNotice}
                onThreadNoticeVisuals={onThreadNoticeVisuals}
              />
            ) : (
              <div className={styles.commentsEmpty}>
                <p className={styles.commentsEmptyText}>
                  {isDiscussionMode
                    ? "No hay aportaciones todavía."
                    : "No hay comentarios todavía."}
                </p>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}
