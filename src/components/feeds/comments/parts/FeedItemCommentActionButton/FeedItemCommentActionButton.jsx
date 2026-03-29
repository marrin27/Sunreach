import styles from "./FeedItemCommentActionButton.module.css";
import { formatNumber } from "../../../../../shared/utils/numbers";

export function FeedItemCommentActionButton({
  isActive = false,
  onClick,
  onKeyDown,
  icon,
  activeIcon,
  label,
  title,
  count,
  showCount = true,
  className = "",
}) {
  return (
    <button
      type="button"
      className={[
        styles.commentActionButton,
        className,
        isActive ? styles.commentActionButtonActive : "",
      ]
        .filter(Boolean)
        .join(" ")}
      aria-label={label}
      aria-pressed={isActive}
      title={title ?? (!showCount ? label : undefined)}
      onClick={onClick}
      onKeyDown={onKeyDown}
    >
      <i
        className={`${isActive ? activeIcon : icon} ${styles.commentActionIcon}`}
        aria-hidden="true"
      ></i>
      {showCount && typeof count === "number" ? <span>{formatNumber(count)}</span> : null}
    </button>
  );
}

export default FeedItemCommentActionButton;
