import { useCallback, useMemo, useRef, useState } from "react";

import { useAppShell } from "@/application/appShell/context/AppShellContext";
import { useFeedback } from "@/components/feedback/context/FeedbackContext";
import { usePostInteraction } from "@/components/posts/behavior/context/PostInteractionContext";
import { useUserLists } from "@/features/lists/contexts/ListsUserContext";
import { useViewStateScope } from "@/application/state/context/ViewStateScopeContext";
import usePersistOnUnmount from "@/hooks/usePersistOnUnmount";
import useRememberState from "@/hooks/useRememberState";
import { useScrollRestore } from "@/hooks/useScrollRestore";
import useParallelAsideScroll from "@/hooks/useParallelAsideScroll";
import useListContextMenu from "../hooks/useListContextMenu";
import useListEditor from "../hooks/useListEditor";
import useListSelection from "../hooks/useListSelection";
import useListsDerivedData from "./useListsDerivedData";
import useListsDetailActions from "./useListsDetailActions";
import useListsNavigation from "./useListsNavigation";
import { buildListPath } from "@/application/routing/viewPaths";
import { createAddNewsToListPostBehaviorContract } from "../adapters/AddNewsToListPostAdapter";
import { createListDetailPostBehaviorContract } from "../adapters/ListDetailPostAdapter";
import { createListsPostBehaviorContract } from "../adapters/ListsPostAdapter";

/**
 * Coordinates the Lists interface state, route snapshots, modal state, and post
 * behavior contracts.
 *
 * This hook is the boundary between the Lists page shell and the smaller hooks
 * that own selection, derived data, navigation, and list-detail mutations. It
 * also keeps the route snapshot current so returning from profiles, detail
 * panels, or the add-news flow restores the same list context.
 *
 * @param {object} [options]
 * @param {(path: string) => void} [options.onNavigatePath] Navigates within the
 * Lists route family when opening or closing a list detail view.
 * @returns {object} Lists page state, refs, handlers, modal state, and post
 * behavior contracts consumed by the page and its detail contexts.
 */
export default function useListsController({ onNavigatePath } = {}) {
  const { activeSection, onNavigateSection, onLogout, onRequestAddNews, onOpenProfile, onSubmitGlobalSearch } =
    useAppShell();
  const viewStateScope = useViewStateScope();
  const resolvedInitialScrollTop = viewStateScope?.initialScrollTop ?? 0;
  const resolvedInitialActiveListId = viewStateScope?.initialActiveListId ?? null;
  const resolvedRememberState = viewStateScope?.onRememberState;

  const refs = {
    scrollContainerRef: useRef(null),
    asideRef: useRef(null),
  };

  const { lists, createList, updateList, removeList } = useUserLists();
  const { showFeedback } = useFeedback();
  const { closePostDetail, openPostDetail } = usePostInteraction();

  const [activeListId, setActiveListId] = useState(resolvedInitialActiveListId);
  const [listSearchValue, setListSearchValue] = useState("");
  const { isBulkDeleteMode, selectedListIds, startBulkDelete, cancelBulkDelete, toggleListSelection } =
    useListSelection();
  const { openMenuListId, toggleListMenu, closeListMenu } = useListContextMenu();
  const {
    isOpen: isListEditorOpen,
    closeModal: closeListEditorModal,
    editValues,
    setEditValues,
    isCreatingList,
    editingList,
    openCreate,
    openEdit,
  } = useListEditor();

  const derivedData = useListsDerivedData({
    lists,
    activeListId,
    selectedNewsId: null,
    listSearchValue,
  });

  const { rememberState: rememberSnapshotHook, didRememberRef } = useScrollRestore({
    scrollContainerRef: refs.scrollContainerRef,
    initialScrollTop: resolvedInitialScrollTop,
    isDetailOpen: false,
  });

  useParallelAsideScroll({ asideRef: refs.asideRef, scrollContainerRef: refs.scrollContainerRef });

  const { remember: rememberSnapshot } = useRememberState({
    rememberState: rememberSnapshotHook,
    didRememberRef,
    onRememberState: resolvedRememberState,
    getBasePayload: () => ({ scrollTop: undefined, activeListId }),
  });

  usePersistOnUnmount({ didRememberRef, persist: rememberSnapshot });

  const navigation = useListsNavigation({
    rememberSnapshot,
    didRememberRef,
    onNavigateSection,
    onRequestAddNews,
    onLogout,
    onOpenProfile,
    activeList: derivedData.activeList,
  });

  const detailActions = useListsDetailActions({
    activeList: derivedData.activeList,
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
  });

  const handleOpenList = useCallback(
    (listId) => {
      closeListMenu();
      onNavigatePath?.(buildListPath(listId));
      setActiveListId(listId);
      rememberSnapshot({ activeListId: listId, scrollTop: 0 });
    },
    [closeListMenu, onNavigatePath, rememberSnapshot, setActiveListId]
  );

  const handleEditNews = useCallback(
    (news) => {
      detailActions.handleEditNews(news, onRequestAddNews, didRememberRef);
    },
    [detailActions, didRememberRef, onRequestAddNews]
  );

  const activeListOriginPath = useMemo(
    () =>
      derivedData.activeList
        ? buildListPath(derivedData.activeList.routeId ?? derivedData.activeList.id)
        : buildListPath(activeListId),
    [activeListId, derivedData.activeList]
  );

  const listDetailPostBehaviorContract = useMemo(
    () =>
      createListDetailPostBehaviorContract({
        openPostDetail,
        originPath: activeListOriginPath,
      }),
    [activeListOriginPath, openPostDetail]
  );

  const listsPostBehaviorContract = useMemo(
    () =>
      createListsPostBehaviorContract({
        onOpenList: (list) => handleOpenList(list?.routeId ?? list?.id),
        onOpenProfile: navigation.handleOpenProfile,
      }),
    [handleOpenList, navigation.handleOpenProfile]
  );

  const handleAsideSearchSubmit = useCallback(
    (query) => onSubmitGlobalSearch?.(query),
    [onSubmitGlobalSearch]
  );

  const listDetailContextValue = {
    onBack: detailActions.handleBackToOverview,
    postBehaviorContract: listDetailPostBehaviorContract,
    onEditNews: handleEditNews,
    onOpenProfile: navigation.handleOpenProfile,
    onOpenMenu: toggleListMenu,
    onEditList: (list) => {
      openEdit(list);
      closeListMenu();
    },
    onDeleteList: (list) => {
      detailActions.confirms.requestDeleteConfirm(list);
      closeListMenu();
    },
    onRemoveSavedList: (list) => {
      detailActions.confirms.requestRemoveSavedConfirm(list);
      closeListMenu();
    },
    onAddNewsToList: detailActions.handleAddNewsToList,
    openMenuListId,
  };

  const addNewsToListPostBehaviorContract = useMemo(
    () =>
      createAddNewsToListPostBehaviorContract({
        openPostDetail,
        originPath: buildListPath(detailActions.addNewsState.addingNewsForList?.routeId ?? detailActions.addNewsState.addingNewsForList?.id),
        onPreviewNews: (news, options = {}) => {
          detailActions.setLocalSelectedAddNewsNews(news);
          detailActions.setLocalAddNewsConversationMode(
            options.conversationMode === "contribution" ? "contribution" : "comments"
          );
        },
      }),
    [detailActions, openPostDetail]
  );

  const addNewsToListContextValue = {
    onBack: () => {
      detailActions.setLocalAddingNewsForList(null);
      detailActions.setLocalSelectedAddNewsNews(null);
      rememberSnapshot({ addingNewsForList: null });
    },
    postBehaviorContract: addNewsToListPostBehaviorContract,
    onEditNews: handleEditNews,
    onOpenProfile: navigation.handleOpenProfile,
  };

  return {
    activeSection,
    onSubmitGlobalSearch,
    handleAsideSearchSubmit,
    refs,
    navigation,
    derivedData,
    detailActions,
    listSearchValue,
    setListSearchValue,
    isBulkDeleteMode,
    selectedListIds,
    startBulkDelete,
    cancelBulkDelete,
    toggleListSelection,
    openMenuListId,
    toggleListMenu,
    closeListMenu,
    isListEditorOpen,
    editValues,
    setEditValues,
    editingList,
    openCreate,
    openEdit,
    handleOpenList,
    rememberSnapshot,
    listsPostBehaviorContract,
    listDetailContextValue,
    addNewsToListContextValue,
  };
}