import { useCallback, useMemo, useState } from "react";

import useConfirmAction from "../../../hooks/useConfirmAction";
import { useI18n } from "../../../contexts/I18nContext";
import { getListDisplayName } from "../../../features/lists/model/listFormatting";
import { buildListPath } from "@/application/navigation/viewPaths";

/**
 * Owns the mutating actions and confirmation flows for list detail screens.
 *
 * The hook centralizes operations that must keep list state, selected news,
 * route snapshots, feedback messages, and modal visibility in sync. Local
 * add-news preview state is kept here because it belongs to the detail workflow
 * rather than the overview list selection model.
 *
 * @param {object} params
 * @param {object|null} params.activeList Current list detail, if one is open.
 * @param {string|null} params.activeListId Current active list id.
 * @param {Function} params.closeDetail Closes the selected news detail.
 * @param {Function} params.closeListEditorModal Closes the list editor modal.
 * @param {Function} params.closeListMenu Closes the contextual list menu.
 * @param {Function} params.createList Creates a new user list.
 * @param {object} params.editValues Current list editor form values.
 * @param {object|null} params.editingList List being edited, if any.
 * @param {boolean} params.isCreatingList Whether the editor is in create mode.
 * @param {Function} params.openDetail Opens a news detail by id.
 * @param {Function} params.openDiscussion Opens a news discussion view.
 * @param {(path: string) => void} [params.onNavigatePath] Lists route
 * navigation callback.
 * @param {Function} params.removeList Removes a user list by id.
 * @param {(payload?: object) => object} params.rememberSnapshot Persists the
 * current Lists view snapshot.
 * @param {Set<string>} params.selectedListIds Selected list ids for bulk
 * deletion.
 * @param {Function} params.setActiveListId Updates the active list id.
 * @param {Function} [params.setAddingNewsForList] Optional external add-news
 * list setter kept for transitional consumers.
 * @param {Function} params.setEditValues Updates editor form values.
 * @param {Function} [params.setSelectedAddNewsNews] Optional external add-news
 * preview setter kept for transitional consumers.
 * @param {Function} params.setSelectedNewsId Updates the selected news id.
 * @param {Function} params.showFeedback Shows localized user feedback.
 * @param {Function} params.updateList Updates an existing user list.
 * @param {Function} params.cancelBulkDelete Leaves bulk-delete mode.
 * @returns {object} Detail actions, add-news state, confirmation state, and
 * mutation handlers used by Lists detail views.
 */
export default function useListsDetailActions({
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
  onNavigatePath,
  removeList,
  rememberSnapshot,
  selectedListIds,
  setActiveListId,
  setAddingNewsForList,
  setEditValues,
  setSelectedAddNewsNews,
  setSelectedNewsId,
  showFeedback,
  updateList,
  cancelBulkDelete,
}) {
  const { t } = useI18n();
  const [selectedAddNewsNews, setLocalSelectedAddNewsNews] = useState(null);
  const [addNewsConversationMode, setLocalAddNewsConversationMode] = useState("comentarios");
  const [addingNewsForList, setLocalAddingNewsForList] = useState(null);

  const handleSelectNews = useCallback(
    (news, options = {}) => {
      if (!news) return;
      openDetail(news.id, options);
      rememberSnapshot({ selectedNewsId: news.id });
    },
    [openDetail, rememberSnapshot]
  );

  const handleBackToOverview = useCallback(() => {
    closeListMenu();
    onNavigatePath?.(buildListPath());
    setActiveListId(null);
    setSelectedNewsId(null);
    setLocalAddingNewsForList(null);
    setLocalSelectedAddNewsNews(null);
    setAddingNewsForList?.(null);
    setSelectedAddNewsNews?.(null);
    rememberSnapshot({ activeListId: null, selectedNewsId: null, addingNewsForList: null });
  }, [closeListMenu, onNavigatePath, rememberSnapshot, setActiveListId, setAddingNewsForList, setSelectedAddNewsNews, setSelectedNewsId]);

  const handleAddNewsToList = useCallback(
    (list) => {
      closeListMenu();
      const target = list ?? activeList ?? null;
      rememberSnapshot({ addingNewsForList: target?.id ?? null });
      setLocalAddingNewsForList(target);
      setLocalSelectedAddNewsNews(null);
      setAddingNewsForList?.(target);
      setSelectedAddNewsNews?.(null);
    },
    [activeList, closeListMenu, rememberSnapshot, setAddingNewsForList, setSelectedAddNewsNews]
  );

  const handleEditNews = useCallback((news, onRequestAddNews, didRememberRef) => {
    if (!news) return;
    const snapshot = rememberSnapshot();
    didRememberRef.current = true;
    onRequestAddNews?.({ originView: "lists", originSection: "Listas", stateSnapshot: snapshot, presetNews: news });
  }, [rememberSnapshot]);

  const { pendingValue: deleteConfirmList, isOpen: isDeleteConfirmOpen, requestConfirm: requestDeleteConfirm, cancelConfirm: cancelDeleteConfirm, confirmAction: confirmDelete } = useConfirmAction({
    onConfirm: (list) => {
      if (!list) return;
      removeList(list.id);
      if (activeListId === list.id) {
        setActiveListId(null);
        setSelectedNewsId(null);
        rememberSnapshot({ activeListId: null, selectedNewsId: null });
      }
      closeListMenu();
      const listName = getListDisplayName(list, t);
      showFeedback({ message: t("lists.feedback.deleted", { name: listName }, `Lista "${listName}" eliminada`) });
    },
  });

  const { pendingValue: removeSavedConfirmList, isOpen: isRemoveSavedConfirmOpen, requestConfirm: requestRemoveSavedConfirm, cancelConfirm: cancelRemoveSavedConfirm, confirmAction: confirmRemoveSaved } = useConfirmAction({
    onConfirm: (list) => {
      if (!list) return;
      removeList(list.id);
      if (activeListId === list.id) {
        setActiveListId(null);
        setSelectedNewsId(null);
        rememberSnapshot({ activeListId: null, selectedNewsId: null });
      }
      closeListMenu();
      const listName = getListDisplayName(list, t);
      showFeedback({ message: t("lists.feedback.removedSaved", { name: listName }, `Lista "${listName}" quitada de guardadas`) });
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
          setSelectedNewsId(null);
        }
      });
      rememberSnapshot({ activeListId: null, selectedNewsId: null });
      cancelBulkDelete();
      closeBulkDeleteConfirm();
    },
  });

  const handleSaveList = useCallback(() => {
    if (isCreatingList) {
      const createdList = createList(editValues);
      const listName = getListDisplayName(createdList, t);
      showFeedback({ message: t("lists.feedback.created", { name: listName }, `Lista "${listName}" creada`) });
      setEditValues({ name: "", description: "", visibility: "public" });
      return;
    }

    if (editingList) {
      updateList(editingList.id, editValues);
      const listName = editValues?.name ?? "";
      showFeedback({ message: t("lists.feedback.updated", { name: listName }, `Lista "${listName}" actualizada`) });
      closeListEditorModal();
    }
  }, [closeListEditorModal, createList, editValues, editingList, isCreatingList, setEditValues, showFeedback, t, updateList]);

  const handleCloseAllModals = useCallback(() => {
    closeListEditorModal();
    cancelDeleteConfirm();
    cancelRemoveSavedConfirm();
    closeListMenu();
    closeBulkDeleteConfirm();
  }, [cancelDeleteConfirm, cancelRemoveSavedConfirm, closeBulkDeleteConfirm, closeListEditorModal, closeListMenu]);

  const addNewsState = useMemo(
    () => ({
      selectedAddNewsNews: selectedAddNewsNews ?? null,
      addNewsConversationMode,
      addingNewsForList: addingNewsForList ?? null,
    }),
    [addNewsConversationMode, addingNewsForList, selectedAddNewsNews]
  );

  return {
    addNewsState,
    setLocalSelectedAddNewsNews,
    setLocalAddNewsConversationMode,
    setLocalAddingNewsForList,
    closeDetail,
    handleSelectNews,
    handleBackToOverview,
    handleAddNewsToList,
    handleEditNews,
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
