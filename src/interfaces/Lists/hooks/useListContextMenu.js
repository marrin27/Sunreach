import { useCallback, useState } from "react";

/**
 * Stores the currently open list overflow menu.
 *
 * This small hook keeps only one menu open at a time and exposes an explicit
 * close handler for scroll, navigation, and modal transitions.
 *
 * @returns {{openMenuListId: string|null, setOpenMenuListId: Function, toggleListMenu: Function, closeListMenu: Function}}
 */
export default function useListContextMenu() {
  const [openMenuListId, setOpenMenuListId] = useState(null);

  const toggleListMenu = useCallback((list) => {
    setOpenMenuListId((current) => (current === list.id ? null : list.id));
  }, []);

  const closeListMenu = useCallback(() => setOpenMenuListId(null), []);

  return { openMenuListId, setOpenMenuListId, toggleListMenu, closeListMenu };
}
