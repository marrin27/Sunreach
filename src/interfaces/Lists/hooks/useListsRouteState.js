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
 * @param {Function} params.setActiveListId Active list setter; only used when
 * no route navigation callback exists.
 * @param {Function} params.rememberSnapshot Persists Lists view state.
 * @param {Function} params.onNavigatePath Path navigation callback. When
 * present, the route remounts the page with the detail state, so local state
 * is never set first.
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
      // Snapshot first: it must capture the overview scroll before anything changes.
      rememberSnapshot({ activeListId: listId }, { markRemembered: true });

      if (typeof onNavigatePath === "function") {
        // Setting local state before navigating would paint the detail once
        // inside the overview scroller, before the route remounts the page.
        onNavigatePath(buildListPath(listId));
        return;
      }

      setActiveListId(listId);
    },
    [buildListPath, closeListMenu, onNavigatePath, rememberSnapshot, setActiveListId]
  );

  return {
    handleOpenList,
  };
}
