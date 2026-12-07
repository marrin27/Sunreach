import { useEffect, useState } from "react";
import { getInitials } from "@/utils/text";
import styles from "./Avatar.module.css";

/**
 * Computes the 2-letter initials shown when a user has no usable photo.
 *
 * Prefers the display name and falls back to the handle (without its leading
 * "@"). Returns "??" when neither is available. The legacy `initials` field
 * some payloads carry is intentionally ignored.
 *
 * @param {string} [displayName]
 * @param {string} [handle]
 * @returns {string}
 */
export function getAvatarInitials(displayName, handle) {
  const base = (displayName || handle || "").replace(/^@/, "").trim();
  return getInitials(base) || "??";
}

/**
 * Single avatar renderer used everywhere in the app, whatever the size.
 *
 * Behaviour contract:
 * - No `avatarUrl`: blue background with the user's initials.
 * - `avatarUrl` that loads: the photo.
 * - `avatarUrl` that fails to load: the same blue initials fallback (the photo
 *   is replaced, so no broken-image icon is ever shown).
 *
 * Size is controlled by the caller, either with `size` or with a class that
 * sets width/height on the wrapper. The wrapper is always a circle.
 *
 * @param {Object} props
 * @param {string} [props.avatarUrl] Photo URL.
 * @param {string} [props.displayName] Display name (alt text + initials source).
 * @param {string} [props.handle] Handle (initials fallback source).
 * @param {number|string} [props.size] Optional width/height (numbers are px).
 * @param {string} [props.className] Extra wrapper class (usually sizing).
 * @param {string} [props.imageClassName] Extra class for the photo.
 * @param {string} [props.initialsClassName] Extra class for the initials text.
 * @param {Object} [props.imageStyle] Inline style for the photo (e.g. crop).
 * @param {string} [props.title] Native tooltip for the wrapper.
 * @param {boolean} [props.decorative] Hide the avatar from assistive technology
 *   (use it when a parent already names the people shown).
 * @returns {import("react").ReactElement} Avatar.
 */
export default function Avatar({
  avatarUrl,
  displayName,
  handle,
  size,
  className = "",
  imageClassName = "",
  initialsClassName = "",
  imageStyle,
  title,
  decorative = false,
}) {
  const [failedUrl, setFailedUrl] = useState(null);

  useEffect(() => {
    setFailedUrl(null);
  }, [avatarUrl]);

  const showPhoto = Boolean(avatarUrl) && failedUrl !== avatarUrl;
  const wrapperClassName = [styles.avatar, className].filter(Boolean).join(" ");
  const sizeStyle = {
    ...LAYOUT_STYLE,
    ...(size === undefined || size === null
      ? null
      : { width: size, height: size, minWidth: size }),
  };

  if (showPhoto) {
    return (
      <span
        className={wrapperClassName}
        style={sizeStyle}
        title={title}
        aria-hidden={decorative ? "true" : undefined}
      >
        <img
          className={[styles.image, imageClassName].filter(Boolean).join(" ")}
          style={imageStyle}
          src={avatarUrl}
          alt={decorative ? "" : (displayName ?? "")}
          loading="lazy"
          onError={() => setFailedUrl(avatarUrl)}
        />
      </span>
    );
  }

  return (
    <span
      className={wrapperClassName}
      style={{ ...sizeStyle, ...INITIALS_STYLE }}
      title={title}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : (displayName ?? handle ?? "")}
      aria-hidden={decorative ? "true" : undefined}
    >
      <span className={[styles.initials, initialsClassName].filter(Boolean).join(" ")} aria-hidden="true">
        {getAvatarInitials(displayName, handle)}
      </span>
    </span>
  );
}

// Inline so no per-surface class (display, padding, line-height) can break the
// circle centering that every avatar shares.
const LAYOUT_STYLE = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  padding: 0,
  lineHeight: 1,
  textAlign: "center",
};

// Inline so no legacy per-surface class can override the unified blue.
const INITIALS_STYLE = {
  background: "var(--avatar-color, var(--color-brand-primary))",
  color: "#fff",
};
