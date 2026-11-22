import Avatar, { getAvatarInitials } from "@/components/uiUtils/Avatar";


/**
 * Renders the shared avatar for post cards, details and comments. It is a thin
 * wrapper over the app-wide `Avatar` component, which owns the photo / blue
 * initials / load-error behaviour.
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
  return (
    <Avatar
      avatarUrl={avatarUrl}
      displayName={displayName}
      handle={handle}
      className={avatarClassName}
      imageClassName={avatarImageClassName}
      initialsClassName={avatarInitialsClassName}
    />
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
  return getAvatarInitials(displayName, handle);
}