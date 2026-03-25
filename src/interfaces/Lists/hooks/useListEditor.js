import { useState } from "react";
import useModalState from "../../../shared/hooks/useModalState";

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
    visibility: "public",
  });

  const isCreatingList = preset?.mode === "create";
  const editingList = preset?.mode === "edit" ? preset.list : null;

  const openCreate = () => {
    openModal({ mode: "create" });
    setEditValues({ name: "", description: "", visibility: "public" });
  };

  const openEdit = (list) => {
    openModal({ mode: "edit", list });
    setEditValues({
      name: list.name,
      description: list.description ?? "",
      visibility: list.visibility ?? "public",
    });
  };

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
