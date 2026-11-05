import { useCallback, useMemo, useState } from "react";

import useConfirmAction from "@/hooks/useConfirmAction";
import { useI18n } from "@/i18n/I18nContext";
import { getListDisplayName } from "@/features/lists/model/listFormatting";
import { buildListPath } from "@/application/routing/viewPaths";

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
 * @param {Function} params.closeListEditorModal Closes the list editor modal.
 * @param {Function} params.closeListMenu Closes the contextual list menu.
 * @param {Function} params.createList Creates a new user list.
 * @param {object} params.editValues Current list editor form values.
 * @param {object|null} params.editingList List being edited, if any.
 * @param {boolean} params.isCreatingList Whether the editor is in create mode.
 * @param {(path: string) => void} [params.onNavigatePath] Lists route
 * navigation callback. When present, the route remounts the page with the
 * overview state, so leaving a detail never edits local state first.
 * @param {Function} params.removeList Removes a user list by id.
 * @param {(payload?: object) => object} params.rememberSnapshot Persists the
 * current Lists view snapshot.
 * @param {Set<string>} params.selectedListIds Selected list ids for bulk
 * deletion.
 * @param {Function} params.setActiveListId Updates the active list id; only
 * used when no route navigation callback exists.
 * @param {Function} params.setEditValues Updates editor form values.
 * @param {Function} params.showFeedback Shows localized user feedback.
 * @param {Function} params.updateList Updates an existing user list.
 * @param {Function} params.cancelBulkDelete Leaves bulk-delete mode.
 * @returns {object} Detail actions, add-news state, confirmation state, and
 * mutation handlers used by Lists detail views.
 */
export default function useListsDetailActions({
  activeList,
  activeListId,
  closeListEditorModal,
  closeListMenu,
  createList,
  editValues,
  editingList,
  isCreatingList,
  onNavigatePath,
  removeList,
  rememberSnapshot,
  selectedListIds,
  setActiveListId,
  setEditValues,
  showFeedback,
  updateList,
  cancelBulkDelete,
}) {
  const { t } = useI18n();
  const [selectedAddNewsNews, setLocalSelectedAddNewsNews] = useState(null);
  const [addNewsConversationMode, setLocalAddNewsConversationMode] = useState("comments");
  const [addingNewsForList, setLocalAddingNewsForList] = useState(null);

  const handleSelectNews = useCallback(
    (news) => {
      if (!news) return;
      rememberSnapshot({ selectedNewsId: news.id });
    },
    [rememberSnapshot]
  );

  /**
   * Leaves the list detail for the overview.
   *
   * With a route callback the navigation remounts the page, so local state is
   * left untouched; without one the active list is cleared locally.
   */
  const leaveListDetail = useCallback(() => {
    if (typeof onNavigatePath === "function") {
      onNavigatePath(buildListPath());
      return;
    }
    setActiveListId(null);
  }, [onNavigatePath, setActiveListId]);

  /**
   * Leaves the list detail when the removed list is the one currently open.
   *
   * @param {string} listId Id of the list that was just removed.
   */
  const closeListIfActive = useCallback(
    (listId) => {
      if (activeListId !== listId) return;
      rememberSnapshot({ activeListId: null, selectedNewsId: null }, { markRemembered: true });
      leaveListDetail();
    },
    [activeListId, leaveListDetail, rememberSnapshot]
  );

  const handleBackToOverview = useCallback(() => {
    closeListMenu();
    rememberSnapshot(
      {
        activeListId: null,
        selectedNewsId: null,
        addingNewsForList: null,
      },
      { markRemembered: true }
    );
    setLocalAddingNewsForList(null);
    setLocalSelectedAddNewsNews(null);
    leaveListDetail();
  }, [closeListMenu, leaveListDetail, rememberSnapshot]);

  const handleAddNewsToList = useCallback(
    (list) => {
      closeListMenu();
      const target = list ?? activeList ?? null;
      rememberSnapshot({ addingNewsForList: target?.id ?? null });
      setLocalAddingNewsForList(target);
      setLocalSelectedAddNewsNews(null);
    },
    [activeList, closeListMenu, rememberSnapshot]
  );

  const handleEditPost = useCallback((news, onRequestAddPost, didRememberRef) => {
    if (!news) return;
    const snapshot = rememberSnapshot();
    didRememberRef.current = true;
    onRequestAddPost?.({ originView: "lists", originSection: "Lists", stateSnapshot: snapshot, presetPost: news });
  }, [rememberSnapshot]);

  const { pendingValue: deleteConfirmList, isOpen: isDeleteConfirmOpen, requestConfirm: requestDeleteConfirm, cancelConfirm: cancelDeleteConfirm, confirmAction: confirmDelete } = useConfirmAction({
    onConfirm: (list) => {
      if (!list) return;
      removeList(list.id);
      closeListIfActive(list.id);
      closeListMenu();
      const listName = getListDisplayName(list, t);
      showFeedback({ message: t("lists.feedback.deleted", { name: listName }, `List "${listName}" deleted`) });
    },
  });

  const { pendingValue: removeSavedConfirmList, isOpen: isRemoveSavedConfirmOpen, requestConfirm: requestRemoveSavedConfirm, cancelConfirm: cancelRemoveSavedConfirm, confirmAction: confirmRemoveSaved } = useConfirmAction({
    onConfirm: (list) => {
      if (!list) return;
      removeList(list.id);
      closeListIfActive(list.id);
      closeListMenu();
      const listName = getListDisplayName(list, t);
      showFeedback({ message: t("lists.feedback.removedSaved", { name: listName }, `List "${listName}" removed from saved`) });
    },
  });

  const { isOpen: isBulkDeleteConfirmOpen, requestConfirm: openBulkDeleteConfirm, cancelConfirm: closeBulkDeleteConfirm, confirmAction: confirmBulkDelete } = useConfirmAction({
    onConfirm: () => {
      if (selectedListIds.size === 0) return;
      selectedListIds.forEach((listId) => {
        if (listId === "ver-mas-tarde") return;
        removeList(listId);
        if (activeListId === listId) leaveListDetail();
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
      showFeedback({ message: t("lists.feedback.created", { name: listName }, `List "${listName}" created`) });
      setEditValues({ name: "", description: "", visibility: "public" });
      return;
    }

    if (editingList) {
      updateList(editingList.id, editValues);
      const listName = editValues?.name ?? "";
      showFeedback({ message: t("lists.feedback.updated", { name: listName }, `List "${listName}" updated`) });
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
    handleSelectNews,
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
  };
}
