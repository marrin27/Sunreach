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
