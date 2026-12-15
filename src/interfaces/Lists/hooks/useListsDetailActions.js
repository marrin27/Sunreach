import { useCallback } from "react";

import useConfirmAction from "@/hooks/useConfirmAction";
import { useI18n } from "@/i18n/I18nContext";
import { getListDisplayName } from "@/features/lists/model/listFormatting";
import { buildListPath } from "@/application/routing/viewPaths";

/**
 * Owns the mutating actions and confirmation flows for list detail screens.
 *
 * The hook centralizes operations that must keep list state, selected news,
 * route snapshots, feedback messages, and modal visibility in sync.
 *
 * @param {object} params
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
 * @returns {object} Confirmation state and mutation handlers used by Lists
 * detail views.
 */
/**
 * Exported React hook that provides the current module state or behavior.
 * @returns {Object} Hook state, derived values, and actions where applicable.
 */
export default function useListsDetailActions({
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
      },
      { markRemembered: true }
    );
    leaveListDetail();
  }, [closeListMenu, leaveListDetail, rememberSnapshot]);

  const handleEditPost = useCallback((news, onRequestAddPost, didRememberRef) => {
    if (!news) return;
    const snapshot = rememberSnapshot();
    didRememberRef.current = true;
    onRequestAddPost?.({ originView: "lists", originSection: "Lists", stateSnapshot: snapshot, presetPost: news });
  }, [rememberSnapshot]);

  const confirmDeleteList = useCallback(
    async (list) => {
      if (!list) return;
      try {
        const removed = await removeList(list.id);
        if (!removed) return;
      } catch (error) {
        showFeedback({ message: t("lists.errors.actionFailed", {}, "The list action could not be completed.") });
        // eslint-disable-next-line no-console
        console.error("List deletion failed", error);
        return;
      }
      closeListIfActive(list.id);
      closeListMenu();
      const listName = getListDisplayName(list, t);
      showFeedback({ message: t("lists.feedback.deleted", { name: listName }, `List "${listName}" deleted`) });
    },
    [closeListIfActive, closeListMenu, removeList, showFeedback, t]
  );
  const { pendingValue: deleteConfirmList, isOpen: isDeleteConfirmOpen, requestConfirm: requestDeleteConfirm, cancelConfirm: cancelDeleteConfirm, confirmAction: confirmDelete } = useConfirmAction({
    onConfirm: confirmDeleteList,
  });

  const confirmRemoveSavedList = useCallback(
    async (list) => {
      if (!list) return;
      try {
        const removed = await removeList(list.id);
        if (!removed) return;
      } catch (error) {
        showFeedback({ message: t("lists.errors.actionFailed", {}, "The list action could not be completed.") });
        // eslint-disable-next-line no-console
        console.error("Saved list removal failed", error);
        return;
      }
      closeListIfActive(list.id);
      closeListMenu();
      const listName = getListDisplayName(list, t);
      showFeedback({ message: t("lists.feedback.removedSaved", { name: listName }, `List "${listName}" removed from saved`) });
    },
    [closeListIfActive, closeListMenu, removeList, showFeedback, t]
  );
  const { pendingValue: removeSavedConfirmList, isOpen: isRemoveSavedConfirmOpen, requestConfirm: requestRemoveSavedConfirm, cancelConfirm: cancelRemoveSavedConfirm, confirmAction: confirmRemoveSaved } = useConfirmAction({
    onConfirm: confirmRemoveSavedList,
  });

  const handleConfirmBulkDelete = useCallback(async () => {
    if (selectedListIds.size === 0) return;

    let removesActiveList = false;
    let hasFailures = false;

    for (const listId of selectedListIds) {
      if (listId === "ver-mas-tarde") continue;
      try {
        const removed = await removeList(listId);
        if (removed && activeListId === listId) removesActiveList = true;
      } catch (error) {
        hasFailures = true;
        // eslint-disable-next-line no-console
        console.error(`List removal failed for ${listId}`, error);
      }
    }

    if (removesActiveList) {
      rememberSnapshot({ activeListId: null, selectedNewsId: null });
      leaveListDetail();
    }
    if (hasFailures) {
      showFeedback({ message: t("lists.errors.actionFailed", {}, "The list action could not be completed.") });
    }
    cancelBulkDelete();
  }, [activeListId, cancelBulkDelete, leaveListDetail, rememberSnapshot, removeList, selectedListIds, showFeedback, t]);
  const { isOpen: isBulkDeleteConfirmOpen, requestConfirm: openBulkDeleteConfirm, cancelConfirm: closeBulkDeleteConfirm, confirmAction: confirmBulkDelete } = useConfirmAction({
    onConfirm: handleConfirmBulkDelete,
  });

  const handleSaveList = useCallback(async () => {
    if (isCreatingList) {
      try {
        const createdList = await createList(editValues);
        const listName = getListDisplayName(createdList, t);
        showFeedback({ message: t("lists.feedback.created", { name: listName }, `List "${listName}" created`) });
        setEditValues({ name: "", description: "", visibility: "private" });
        closeListEditorModal();
      } catch (error) {
        showFeedback({ message: t("lists.errors.actionFailed", {}, "The list action could not be completed.") });
        // eslint-disable-next-line no-console
        console.error("List creation failed", error);
      }
      return;
    }

    if (editingList) {
      try {
        await updateList(editingList.id, editValues);
        const listName = editValues?.name ?? "";
        showFeedback({ message: t("lists.feedback.updated", { name: listName }, `List "${listName}" updated`) });
        closeListEditorModal();
      } catch (error) {
        showFeedback({ message: t("lists.errors.actionFailed", {}, "The list action could not be completed.") });
        // eslint-disable-next-line no-console
        console.error("List update failed", error);
      }
    }
  }, [closeListEditorModal, createList, editValues, editingList, isCreatingList, setEditValues, showFeedback, t, updateList]);

  const handleCloseAllModals = useCallback(() => {
    closeListEditorModal();
    cancelDeleteConfirm();
    cancelRemoveSavedConfirm();
    closeListMenu();
    closeBulkDeleteConfirm();
  }, [cancelDeleteConfirm, cancelRemoveSavedConfirm, closeBulkDeleteConfirm, closeListEditorModal, closeListMenu]);

  return {
    handleBackToOverview,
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
