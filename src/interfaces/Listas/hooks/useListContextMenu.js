import { useState } from "react";

export default function useListContextMenu() {
  const [openMenuListId, setOpenMenuListId] = useState(null);

  const toggleListMenu = (list) => {
    setOpenMenuListId((current) => (current === list.id ? null : list.id));
  };

  const closeListMenu = () => setOpenMenuListId(null);

  return { openMenuListId, setOpenMenuListId, toggleListMenu, closeListMenu };
}
