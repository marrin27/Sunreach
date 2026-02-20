import IconButton from "../../../IconButton/IconButton";

export default function FeedDetailHeader({
  styles,
  backButtonAriaLabel,
  title,
  onBack,
  shouldShowReply,
  onReply,
}) {
  return (
    <header className={styles.postDetailHeader}>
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
