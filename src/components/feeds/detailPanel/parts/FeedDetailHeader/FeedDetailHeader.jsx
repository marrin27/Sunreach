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
    <header data-feed-detail-header="true" className={styles.postDetailHeader}>
      <IconButton
        className={styles.postDetailBack}
        icon="fa-solid fa-arrow-left"
        label={backButtonAriaLabel}
        onClick={onBack}
      />
      <span className={styles.postDetailTitle}>{title}</span>
      {shouldShowReply ? (
        <button type="button" className={styles.postDetailReplyButton} onClick={onReply}>
          Comentar
        </button>
      ) : null}
    </header>
  );
}
