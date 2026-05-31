import { useEffect, useRef } from "react";
import FeedItemComments from "../../../comments/FeedItemComments";
import { useI18n } from "@/i18n/I18nContext";
import styles from "./FeedDetailBody.module.css";

/**
 * Lays out the detail scroll body, optional pages, composer, and conversation list.
 *
 * The body receives already-composed JSX sections from the parent so it can
 * focus on scroll structure and the conversation empty state.
 *
 * @param {Object} props
 * @returns {JSX.Element}
 */
export default function FeedDetailBody({
  scrollRef,
  newsBlock,
  afterNews,
  pages,
  hideConversation,
  conversationHeader,
  commentComposer,
  preparedComments,
  parentCommentsPaginationSentinelRef,
  repliesPaginationSentinelRef,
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
    // Discussion mode is often opened from a shortcut near the news actions;
    // bring the contribution area into view without resetting the whole panel.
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
                paginationSentinelRef={parentCommentsPaginationSentinelRef}
                replyPaginationSentinelRef={repliesPaginationSentinelRef}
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
