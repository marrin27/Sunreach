/**
 * Exported shared constant used by frontend consumers.
 * @type {*}
 */
export const READ_LATER_LIST_ID = "ver-mas-tarde";

/**
 * Ensures the active user always has their protected Read later list.
 *
 * @param {Array<Object>} lists Existing user and overview lists.
 * @param {Object|null} currentUser Active user identity.
 * @returns {Array<Object>} Lists with Read later first and without duplicates.
 */
export function ensureReadLaterList(lists, currentUser) {
  const existingLists = Array.isArray(lists) ? lists : [];
  const readLaterList = existingLists.find(
    (list) => String(list.id) === READ_LATER_LIST_ID
  ) ?? {
    id: READ_LATER_LIST_ID,
    routeId: READ_LATER_LIST_ID,
    name: "Read later",
    description: "",
    visibility: "private",
    createdBy: {
      displayName: currentUser?.displayName ?? "You",
      handle: currentUser?.handle ?? "",
      isCurrentUser: true,
    },
    news: [],
  };

  return [
    readLaterList,
    ...existingLists.filter((list) => String(list.id) !== READ_LATER_LIST_ID),
  ];
}
