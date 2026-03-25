import IconButton from "../../../../uiUtils/IconButton/IconButton";
import styles from "./FeedDetailHeader.module.css";

export default function FeedDetailHeader({
  backButtonAriaLabel,
  title,
  onBack,
  shouldShowReply,
  onReply,
}) {
  return (
    <header data-feed-detail-header="true" className={styles.newsDetailHeader}>
      <IconButton
        className={styles.newsDetailBack}
        icon="fa-solid fa-arrow-left"
        label={backButtonAriaLabel}
        onClick={onBack}
      />
      <span className={styles.newsDetailTitle}>{title}</span>
      {shouldShowReply ? (
        <button type="button" className={styles.newsDetailReplyButton} onClick={onReply}>
          Comentar
        </button>
      ) : null}
    </header>
  );
}
