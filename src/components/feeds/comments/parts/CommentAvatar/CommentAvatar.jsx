import styles from "./CommentAvatar.module.css";
import { combineClassNames } from "../../hooks/threadUtils";
import { renderFeedAvatar } from "@/components/feeds/shared/avatar/renderFeedAvatar";
 
/**
 * Renders a comment avatar with repository-backed fallbacks.
 *
 * Delegates to the shared feed avatar renderer so comments match the same
 * photo-or-initials contract used by feed cards and detail panels.
 *
 * @param {Object} props - Avatar props.
 * @param {string} [props.avatarUrl] - Explicit avatar image URL.
 * @param {string} [props.avatarColor] - Fallback background color for the initials circle.
 * @param {string} [props.displayName] - Profile display name.
 * @param {string} [props.handle] - Profile handle.
 * @param {string} [props.className=""] - Optional extra class name.
 * @returns {import("react").ReactElement} Avatar image or initials fallback.
 */
export default function CommentAvatar({ avatarUrl, avatarColor, displayName, handle, className = "" }) {
  return renderFeedAvatar({
    avatarUrl,
    avatarColor,
    displayName,
    handle,
    avatarClassName: combineClassNames(styles.commentAvatarWrapper, className),
    avatarImageClassName: styles.commentAvatarImage,
    avatarInitialsClassName: styles.commentAvatarInitials,
  });
}
