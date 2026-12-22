import styles from "./PostCommentActionButton.module.css";
import { formatNumber } from "@/utils/numbers";

/**
 * Icon/count button used by comment toolbars.
 *
 * @param {Object} props - Button props.
 * @param {boolean} [props.isActive=false] - Whether the action is active.
 * @param {Function} [props.onClick] - Click handler.
 * @param {Function} [props.onKeyDown] - Keydown handler.
 * @param {string} props.icon - FontAwesome class for the inactive icon.
 * @param {string} props.activeIcon - FontAwesome class for the active icon.
 * @param {string} props.label - Accessible action label.
 * @param {string} [props.title] - Optional browser tooltip title.
 * @param {number} [props.count] - Optional count to display.
 * @param {string} [props.countSuffix=""] - Text appended to the count, such as "+" when more exist.
 * @param {boolean} [props.showCount=true] - Whether to render the count.
 * @param {string} [props.className=""] - Optional extra class name.
 * @returns {import("react").ReactElement} Accessible comment action button.
 */
export function PostCommentActionButton({
  isActive = false,
  onClick,
  onKeyDown,
  icon,
  activeIcon,
  label,
  title,
  count,
  countSuffix = "",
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
      {showCount && typeof count === "number" ? <span>{formatNumber(count)}{countSuffix}</span> : null}
    </button>
  );
}

export default PostCommentActionButton;
