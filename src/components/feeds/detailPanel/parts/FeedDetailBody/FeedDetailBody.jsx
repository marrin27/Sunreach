import { useEffect, useRef } from "react";
import FeedItemComments from "../../../comments/FeedItemComments";
import { useI18n } from "../../../../../shared/contexts/I18nContext";
import styles from "./FeedDetailBody.module.css";

export default function FeedDetailBody({
  scrollRef,
  newsBlock,
  afterNews,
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
  const { t } = useI18n();
  const contributionsSectionRef = useRef(null);

  useEffect(() => {
    if (conversationMode !== "discursion") return;
    contributionsSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [conversationMode]);

  return (
    <div className={styles.newsDetailContent}>
      <div ref={scrollRef} className={styles.newsDetailScroll}>
        {newsBlock}
        {afterNews}
        {pages}
        {!hideConversation ? (
          <div ref={contributionsSectionRef} className={styles.newsDetailComments}>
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
                    ? t('feed.noContributionsYet', {}, 'No hay aportaciones todavía.')
                    : t('feed.noCommentsYet', {}, 'No hay comentarios todavía.')}
                </p>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}
