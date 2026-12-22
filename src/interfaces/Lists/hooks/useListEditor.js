import { useCallback, useState } from "react";
import useModalState from "@/hooks/useModalState";

/**
 * Owns create/edit modal state for user lists.
 *
 * The hook normalizes both modal modes into one `editValues` object so the
 * modal parts can stay mode-agnostic while the controller decides whether to
 * create a new list or update an existing one.
 *
 * @returns {object} Modal visibility, current draft values, and open helpers.
 */
export default function useListEditor() {
  const {
    isOpen,
    preset,
    openModal,
    closeModal,
  } = useModalState();

  const [editValues, setEditValues] = useState({
    name: "",
    description: "",
    visibility: "private",
  });

  const isCreatingList = preset?.mode === "create";
  const editingList = preset?.mode === "edit" ? preset.list : null;

  const openCreate = useCallback(() => {
    openModal({ mode: "create" });
    setEditValues({ name: "", description: "", visibility: "private" });
  }, [openModal]);

  const openEdit = useCallback((list) => {
    openModal({ mode: "edit", list });
    setEditValues({
      name: list.name,
      description: list.description ?? "",
      visibility: list.visibility ?? "public",
    });
  }, [openModal]);

  return {
    isOpen,
    closeModal,
    editValues,
    setEditValues,
    isCreatingList,
    editingList,
    openCreate,
    openEdit,
  };
}
