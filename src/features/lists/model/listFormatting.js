/**
 * Returns the display name for a list, including system-list localization.
 *
 * @param {object|null} list List entity.
 * @param {Function} t Translation function.
 * @returns {string} User-facing list name.
 */
export function getListDisplayName(list, t) {
  if (!list) return "";
  if (list.id === "ver-mas-tarde") {
    return t("lists.readLaterName", {}, "Read later");
  }
  return list.name ?? "";
}
