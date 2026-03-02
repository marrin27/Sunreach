import { useState } from "react";

export default function useListSelection() {
  const [isBulkDeleteMode, setIsBulkDeleteMode] = useState(false);
  const [selectedListIds, setSelectedListIds] = useState(() => new Set());

  const startBulkDelete = () => {
    setIsBulkDeleteMode(true);
    setSelectedListIds(new Set());
  };

  const cancelBulkDelete = () => {
    setIsBulkDeleteMode(false);
    setSelectedListIds(new Set());
  };

  const toggleListSelection = (list) => {
    if (!list || list.id === "ver-mas-tarde") return;

    setSelectedListIds((current) => {
      const next = new Set(current);
      if (next.has(list.id)) next.delete(list.id);
      else next.add(list.id);
      return next;
    });
  };

  return {
    isBulkDeleteMode,
    selectedListIds,
    setSelectedListIds,
    startBulkDelete,
    cancelBulkDelete,
    toggleListSelection,
  };
}
