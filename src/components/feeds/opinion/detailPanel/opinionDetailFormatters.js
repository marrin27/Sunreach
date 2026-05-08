/**
 * Builds fallback initials from a display name or handle.
 *
 * @param {string} displayName Profile display name.
 * @param {string} handle Profile handle.
 * @returns {string} Up to two uppercase initials.
 */
export const buildInitials = (displayName, handle) => {
  const base = displayName || handle || "";
  if (!base) {
    return "";
  }

  return base
    .replace(/^@/, "")
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
};
