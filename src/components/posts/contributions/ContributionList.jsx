import styles from "./ContributionList.module.css";
import FeedComments from "../comments/PostComments";
import { useI18n } from "@/i18n/I18nContext";

const CONTRIBUTION_MODE = "contribution";

/**
 * Renders the contribution-only comment list for a detail panel.
 *
 * When the conversation is in comments mode the list renders nothing so the
 * parent can fall back to the normal comment rendering path. In contribution
 * mode the list filters to `mode === "contribution"` items, delegates
 * rendering to `FeedComments`, and shows an empty state when no
 * contributions exist.
 *
 * @param {Object} props
 * @param {Array<Object>} props.comments Full, unfiltered comment array.
 * @param {string} props.conversationMode Current conversation mode
 * ("comments" | "contribution").
 * @param {Object} [props.commentThreadVisibilityProps] Thread visibility props.
 * @param {Object|null} [props.threadNotice] Thread notice object.
 * @param {Function} [props.onDismissThreadNotice] Dismiss handler.
 * @param {Function} [props.onThreadNoticeVisuals] Visuals callback.
 * @param {Object|null} [props.parentCommentsPaginationSentinelRef] Parent pagination ref.
 * @param {Object|null} [props.repliesPaginationSentinelRef] Replies pagination ref.
 * @returns {JSX.Element|null} Contribution list or null.
 */
export default function ContributionList({
  comments,
  conversationMode,
  commentThreadVisibilityProps,
  threadNotice,
  onDismissThreadNotice,
  onThreadNoticeVisuals,
  parentCommentsPaginationSentinelRef,
  repliesPaginationSentinelRef,
}) {
  const { t } = useI18n();

  if (conversationMode !== CONTRIBUTION_MODE) {
    return null;
  }

  const contributionComments = (comments ?? []).filter(
    (comment) => comment?.mode === "contribution"
  );

  if (contributionComments.length === 0) {
    return (
      <div className={styles.contentEmpty}>
        <p className={styles.contentEmptyText}>
          {t("post.noContributionsYet", {}, "No contributions yet.")}
        </p>
      </div>
    );
  }

  return (
    <FeedComments
      comments={contributionComments}
      paginationSentinelRef={parentCommentsPaginationSentinelRef}
      replyPaginationSentinelRef={repliesPaginationSentinelRef}
      {...commentThreadVisibilityProps}
      threadNotice={threadNotice}
      onDismissThreadNotice={onDismissThreadNotice}
      onThreadNoticeVisuals={onThreadNoticeVisuals}
    />
  );
}
