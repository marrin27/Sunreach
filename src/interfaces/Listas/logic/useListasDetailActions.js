import { useCallback, useMemo, useState } from "react";

import useConfirmAction from "../../../shared/hooks/useConfirmAction";

export default function useListasDetailActions({
  activeList,
  activeListId,
  closeDetail,
  closeListEditorModal,
  closeListMenu,
  createList,
  editValues,
  editingList,
  isCreatingList,
  openDetail,
  openDiscussion,
  removeList,
  rememberSnapshot,
  selectedListIds,
  setActiveListId,
  setAddingNewsForList,
  setAddNewsConversationMode,
  setEditValues,
  setSelectedAddNewsPost,
  setSelectedPostId,
  showFeedback,
  updateList,
  cancelBulkDelete,
}) {
  const [selectedAddNewsPost, setLocalSelectedAddNewsPost] = useState(null);
  const [addNewsConversationMode, setLocalAddNewsConversationMode] = useState("comentarios");
  const [addingNewsForList, setLocalAddingNewsForList] = useState(null);

  const handleSelectPost = useCallback(
    (post, options = {}) => {
      if (!post) return;
      openDetail(post.id, options);
      rememberSnapshot({ selectedPostId: post.id });
    },
    [openDetail, rememberSnapshot]
  );

  const handleBackToOverview = useCallback(() => {
    closeListMenu();
    setActiveListId(null);
    setSelectedPostId(null);
    setLocalAddingNewsForList(null);
    setLocalSelectedAddNewsPost(null);
    setAddingNewsForList?.(null);
    setSelectedAddNewsPost?.(null);
    rememberSnapshot({ activeListId: null, selectedPostId: null, addingNewsForList: null });
  }, [closeListMenu, rememberSnapshot, setActiveListId, setAddingNewsForList, setSelectedAddNewsPost, setSelectedPostId]);

  const handleAddNewsToList = useCallback(
    (list) => {
      closeListMenu();
      const target = list ?? activeList ?? null;
      rememberSnapshot({ addingNewsForList: target?.id ?? null });
      setLocalAddingNewsForList(target);
      setLocalSelectedAddNewsPost(null);
      setAddingNewsForList?.(target);
      setSelectedAddNewsPost?.(null);
    },
    [activeList, closeListMenu, rememberSnapshot, setAddingNewsForList, setSelectedAddNewsPost]
  );

  const handleEditPost = useCallback((post, onRequestAddNews, didRememberRef) => {
    if (!post) return;
    const snapshot = rememberSnapshot();
    didRememberRef.current = true;
    onRequestAddNews?.({ originView: "lists", originSection: "Listas", stateSnapshot: snapshot, presetPost: post });
  }, [rememberSnapshot]);

  const { pendingValue: deleteConfirmList, isOpen: isDeleteConfirmOpen, requestConfirm: requestDeleteConfirm, cancelConfirm: cancelDeleteConfirm, confirmAction: confirmDelete } = useConfirmAction({
    onConfirm: (list) => {
      if (!list) return;
      removeList(list.id);
      if (activeListId === list.id) {
        setActiveListId(null);
        setSelectedPostId(null);
        rememberSnapshot({ activeListId: null, selectedPostId: null });
      }
      closeListMenu();
      showFeedback({ message: `Lista "${list.name}" eliminada` });
    },
  });

  const { pendingValue: removeSavedConfirmList, isOpen: isRemoveSavedConfirmOpen, requestConfirm: requestRemoveSavedConfirm, cancelConfirm: cancelRemoveSavedConfirm, confirmAction: confirmRemoveSaved } = useConfirmAction({
    onConfirm: (list) => {
      if (!list) return;
      removeList(list.id);
      if (activeListId === list.id) {
        setActiveListId(null);
        setSelectedPostId(null);
        rememberSnapshot({ activeListId: null, selectedPostId: null });
      }
      closeListMenu();
      showFeedback({ message: `Lista "${list.name}" quitada de guardadas` });
    },
  });

  const { isOpen: isBulkDeleteConfirmOpen, requestConfirm: openBulkDeleteConfirm, cancelConfirm: closeBulkDeleteConfirm, confirmAction: confirmBulkDelete } = useConfirmAction({
    onConfirm: () => {
      if (selectedListIds.size === 0) return;
      selectedListIds.forEach((listId) => {
        if (listId === "ver-mas-tarde") return;
        removeList(listId);
        if (activeListId === listId) {
          setActiveListId(null);
          setSelectedPostId(null);
        }
      });
      rememberSnapshot({ activeListId: null, selectedPostId: null });
      cancelBulkDelete();
      closeBulkDeleteConfirm();
    },
  });

  const handleSaveList = useCallback(() => {
    if (isCreatingList) {
      const createdList = createList(editValues);
      showFeedback({ message: `Lista "${createdList.name}" creada` });
      setEditValues({ name: "", description: "", visibility: "public" });
      return;
    }

    if (editingList) {
      updateList(editingList.id, editValues);
      showFeedback({ message: `Lista "${editValues.name}" actualizada` });
      closeListEditorModal();
    }
  }, [closeListEditorModal, createList, editValues, editingList, isCreatingList, setEditValues, showFeedback, updateList]);

  const handleCloseAllModals = useCallback(() => {
    closeListEditorModal();
    cancelDeleteConfirm();
    cancelRemoveSavedConfirm();
    closeListMenu();
    closeBulkDeleteConfirm();
  }, [cancelDeleteConfirm, cancelRemoveSavedConfirm, closeBulkDeleteConfirm, closeListEditorModal, closeListMenu]);

  const addNewsState = useMemo(
    () => ({
      selectedAddNewsPost: selectedAddNewsPost ?? null,
      addNewsConversationMode,
      addingNewsForList: addingNewsForList ?? null,
    }),
    [addNewsConversationMode, addingNewsForList, selectedAddNewsPost]
  );

  return {
    addNewsState,
    setLocalSelectedAddNewsPost,
    setLocalAddNewsConversationMode,
    setLocalAddingNewsForList,
    closeDetail,
    handleSelectPost,
    handleBackToOverview,
    handleAddNewsToList,
    handleEditPost,
    handleSaveList,
    handleCloseAllModals,
    confirms: {
      deleteConfirmList,
      isDeleteConfirmOpen,
      requestDeleteConfirm,
      cancelDeleteConfirm,
      confirmDelete,
      removeSavedConfirmList,
      isRemoveSavedConfirmOpen,
      requestRemoveSavedConfirm,
      cancelRemoveSavedConfirm,
      confirmRemoveSaved,
      isBulkDeleteConfirmOpen,
      openBulkDeleteConfirm,
      closeBulkDeleteConfirm,
      confirmBulkDelete,
    },
    openDiscussion,
  };
}
