import { formatDisplayHandle } from "@/utils/text";

/**
 * Renders a user handle with its leading `@`.
 *
 * Single place that formats a handle for display. The "(YOU)" marker for the
 * logged-in user goes next to the display name (see `YouBadge`), not here.
 *
 * @param {Object} props
 * @param {string} [props.handle] Raw handle (with or without a leading `@`).
 * @param {string} [props.className] Class applied to the handle element.
 * @returns {import("react").ReactElement|null} Handle text, or null when empty.
 */
export default function UserHandle({ handle, className }) {
  const displayHandle = formatDisplayHandle(handle);
  return displayHandle ? <span className={className}>{displayHandle}</span> : null;
}
