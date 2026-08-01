/**
 * Builds initials from a display name.
 *
 * @param {string} [name=""] - Display name.
 * @returns {string} Up to two uppercase initials.
 */
export function getInitials(name = "") {
  return name
    .split(" ")
    .map((part) => part.charAt(0))
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

/**
 * Formats a bare handle for UI display while keeping the canonical mock data
 * free of the @ prefix.
 *
 * @param {string} [handle=""] - Bare or prefixed handle.
 * @returns {string} UI-safe handle with a leading @.
 */
export function formatDisplayHandle(handle = "") {
  const safeHandle = String(handle ?? "").trim();
  if (!safeHandle) return "";
  return safeHandle.startsWith("@") ? safeHandle : `@${safeHandle}`;
}
