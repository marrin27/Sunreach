import { useCallback, useState } from "react";

/**
 * Manages bulk-selection state for list deletion and saved-list removal.
 *
 * The saved-for-later list is intentionally excluded from selection because it
 * is a protected system list rather than a user-created collection.
 *
 * @returns {object} Bulk-removal mode state, selected list ids, and selection
 * handlers.
 */
export default function useListSelection() {
  const [isBulkDeleteMode, setIsBulkDeleteMode] = useState(false);
  const [selectedListIds, setSelectedListIds] = useState(() => new Set());

  const startBulkDelete = useCallback(() => {
    setIsBulkDeleteMode(true);
    setSelectedListIds(new Set());
  }, []);

  const cancelBulkDelete = useCallback(() => {
    setIsBulkDeleteMode(false);
    setSelectedListIds(new Set());
  }, []);

  const toggleListSelection = useCallback((list) => {
    if (!list || list.id === "ver-mas-tarde") return;

    setSelectedListIds((current) => {
      const next = new Set(current);
      if (next.has(list.id)) next.delete(list.id);
      else next.add(list.id);
      return next;
    });
  }, []);

  return {
    isBulkDeleteMode,
    selectedListIds,
    setSelectedListIds,
    startBulkDelete,
    cancelBulkDelete,
    toggleListSelection,
  };
}
