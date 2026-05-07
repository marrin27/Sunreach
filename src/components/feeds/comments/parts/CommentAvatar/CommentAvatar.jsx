import styles from "./CommentAvatar.module.css";
import {
  buildAvatarPlaceholder,
  combineClassNames,
  resolveAvatarInitials,
} from "../../hooks/threadUtils";

/**
 * Renders a comment avatar with repository-backed fallbacks.
 *
 * If no explicit avatar URL is available, the component asks the thread helper
 * for a deterministic placeholder before falling back to initials.
 *
 * @param {Object} props - Avatar props.
 * @param {string} [props.avatarUrl] - Explicit avatar image URL.
 * @param {string} [props.initials] - Provided profile initials.
 * @param {string} [props.displayName] - Profile display name.
 * @param {string} [props.handle] - Profile handle.
 * @param {string} [props.className=""] - Optional extra class name.
 * @returns {import("react").ReactElement} Avatar image or initials fallback.
 */
export default function CommentAvatar({ avatarUrl, initials, displayName, handle, className = "" }) {
  const resolvedInitials = resolveAvatarInitials(initials, displayName, handle);
  const effectiveAvatarUrl = avatarUrl || buildAvatarPlaceholder(handle, resolvedInitials);

  if (effectiveAvatarUrl) {
    return (
      <img
        src={effectiveAvatarUrl}
        alt={`Avatar de ${displayName ?? handle ?? "la cuenta"}`}
        className={combineClassNames(styles.commentAvatarImage, className)}
        loading="lazy"
      />
    );
  }

  return (
    <span className={combineClassNames(styles.commentAvatarInitials, className)} aria-hidden="true">
      {resolvedInitials}
    </span>
  );
}
