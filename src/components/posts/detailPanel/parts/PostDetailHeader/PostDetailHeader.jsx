import IconButton from "../../../../uiUtils/IconButton/IconButton";
import styles from "./PostDetailHeader.module.css";

/**
 * Renders the sticky header for post detail panels.
 *
 * The floating reply button appears only when the inline composer is out of
 * view, based on visibility state owned by the detail controller.
 *
 * @param {Object} props
 * @returns {JSX.Element}
 */
export default function PostDetailHeader({
  backButtonAriaLabel,
  title,
  onBack,
  shouldShowReply,
  onReply,
}) {
  return (
    <header data-post-detail-header="true" className={styles.newsDetailHeader}>
      <IconButton
        className={styles.newsDetailBack}
        icon="fa-solid fa-arrow-left"
        label={backButtonAriaLabel}
        onClick={onBack}
      />
      <span className={styles.newsDetailTitle}>{title}</span>
      {shouldShowReply ? (
        <button type="button" className={styles.newsDetailReplyButton} onClick={onReply}>
          comment
        </button>
      ) : null}
    </header>
  );
}
