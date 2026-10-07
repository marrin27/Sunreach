import styles from "./PostCommentAvatar.module.css";
import { combineClassNames } from "../../hooks/threadUtils";
import { renderPostAvatar } from "@/components/posts/postPage/avatar/renderPostAvatar";
 
/**
 * Renders a comment avatar with repository-backed fallbacks.
 *
 * Delegates to the shared post avatar renderer so comments match the same
 * photo-or-initials contract used by post cards and detail panels.
 *
 * @param {Object} props - Avatar props.
 * @param {string} [props.avatarUrl] - Explicit avatar image URL.
 * @param {string} [props.displayName] - Profile display name.
 * @param {string} [props.handle] - Profile handle.
 * @param {string} [props.className=""] - Optional extra class name.
 * @returns {import("react").ReactElement} Avatar image or initials fallback.
 */
export default function CommentAvatar({ avatarUrl, displayName, handle, className = "" }) {
  return renderPostAvatar({
    avatarUrl,
    displayName,
    handle,
    avatarClassName: combineClassNames(styles.commentAvatarWrapper, className),
    avatarImageClassName: styles.commentAvatarImage,
    avatarInitialsClassName: styles.commentAvatarInitials,
  });
}
