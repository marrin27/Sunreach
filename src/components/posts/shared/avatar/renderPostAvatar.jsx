import { getInitials } from "@/utils/text";


/**
 * Renders the shared avatar visual (photo or initials fallback) used by both
 * post cards and post detail views, so the avatar-vs-initials decision lives
 * in one place instead of being reimplemented per surface.
 *
 * @param {object} params
 * @param {string} [params.avatarUrl] Author photo URL.
 * @param {string} [params.displayName] Author display name (alt text + initials source).
 * @param {string} [params.handle] Author handle (initials fallback source).
 * @param {string} params.avatarClassName Wrapper class name.
 * @param {string} params.avatarImageClassName Image class name.
 * @param {string} params.avatarInitialsClassName Initials text class name.
 * @returns {import("react").ReactElement} Avatar visual.
 */
export function renderPostAvatar({
  avatarUrl,
  displayName,
  handle,
  avatarClassName,
  avatarImageClassName,
  avatarInitialsClassName,
}) {
  if (avatarUrl) {
    return (
      <span className={avatarClassName}>
        <img
          className={avatarImageClassName}
          src={avatarUrl}
          alt={displayName ?? ""}
          loading="lazy"
        />
      </span>
    );
  }

  // No avatarUrl: falls back to the wrapper's own CSS default
  // (var(--avatar-color, var(--color-brand-primary))) — one unified blue for
  // every user without a custom photo. Never pass a per-entity color here.

  return (
     <span className={avatarClassName}>
      <span className={avatarInitialsClassName}>{getPostAuthorInitials(displayName, handle)}</span>
    </span>
  );
}

/**
 * Computes a 2-letter initials fallback from a display name or handle.
 *
 * Thin wrapper over the canonical `getInitials` (utils/text.js) that adds the
 * post-specific fallback chain: prefer displayName, fall back to a handle
 * (stripping its leading @), and return a placeholder when neither is
 * available. The `initials` field some entities return from the backend is
 * legacy and must not be used.
 *
 * @param {string} [displayName]
 * @param {string} [handle]
 * @returns {string}
 */
export function getPostAuthorInitials(displayName, handle) {
  const base = (displayName || handle || "").replace(/^@/, "").trim();
  return getInitials(base) || "??";
 }

// Backward-compatible aliases.
export const renderPostAvatar = renderPostAvatar;
export const getPostAuthorInitials = getPostAuthorInitials;