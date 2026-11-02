import { useCallback } from "react";

/**
 * Owns list-detail orchestration: opening a list combines menu closing,
 * route navigation, active-list state, and view-memory snapshot.
 *
 * This is the single place where those four concerns meet for the Lists
 * overview. Pure list mutations (create/update/remove, bulk delete) stay in
 * `useListsDetailActions`, which only touches the repository and selection
 * state — it never decides *which* list is open or *where* the user goes.
 *
 * @param {object} params
 * @param {Function} params.setActiveListId Active list setter.
 * @param {Function} params.rememberSnapshot Persists Lists view state.
 * @param {Function} params.onNavigatePath Path navigation callback.
 * @param {Function} params.buildListPath Builds the route path for a list.
 * @param {Function} params.closeListMenu Closes the contextual list menu.
 * @returns {object} List-detail orchestration handler.
 */
export default function useListsRouteState({
  setActiveListId,
  rememberSnapshot,
  onNavigatePath,
  buildListPath,
  closeListMenu,
}) {
  const handleOpenList = useCallback(
    (listId) => {
      closeListMenu();
      rememberSnapshot({ activeListId: listId }, { markRemembered: true });
      setActiveListId(listId);
      onNavigatePath?.(buildListPath(listId));
    },
    [buildListPath, closeListMenu, onNavigatePath, rememberSnapshot, setActiveListId]
  );

  return {
    handleOpenList,
  };
}