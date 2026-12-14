import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { useAppShell } from "@/application/appShell/context/AppShellContext";
import { useFeedback } from "@/components/feedback/contexts";
import { usePostInteraction } from "@/components/posts/contexts";
import { useUserLists } from "@/features/lists/contexts/ListsUserContext";
import { useViewStateScope } from "@/application/state/context/ViewStateScopeContext";
import usePersistOnUnmount from "@/hooks/usePersistOnUnmount";
import useRememberState from "@/hooks/useRememberState";
import { useScrollRestore } from "@/hooks/useScrollRestore";
import resolveLayoutScrollElement from "@/hooks/resolveLayoutScrollElement";
import useParallelAsideScroll from "@/hooks/useParallelAsideScroll";
import useListContextMenu from "../hooks/useListContextMenu";
import useListEditor from "../hooks/useListEditor";
import useListSelection from "../hooks/useListSelection";
import useListsDetailActions from "./useListsDetailActions";
import useListsDerivedData from "./useListsDerivedData";
import useAddNewsFlow from "./useAddNewsFlow";
import useListsNavigation from "./useListsNavigation";
import useListsRouteState from "./useListsRouteState";
import { useFeaturedSources } from "@/features/user";
import { buildListPath } from "@/application/routing/viewPaths";
import { createAddNewsToListPostBehaviorContract } from "../adapters/AddNewsToListPostAdapter";
import { createListDetailPostBehaviorContract } from "../adapters/ListDetailPostAdapter";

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
/**
 * Coordinates the Lists interface and the page-memory boundary for list detail.
 *
 * Route state, selection, editor, confirmations, and add-news flows remain
 * separate hooks. This controller composes them and exposes a stable context
 * contract to the Lists page and detail surfaces.
 *
 * @param {Object} [options] Controller options.
 * @param {Function} [options.onNavigatePath] Path navigation callback.
 * @returns {Object} List state, handlers, modal state, and behavior contracts.
 */
export default function useListsController({ onNavigatePath } = {}) {
  const { activeSection, onNavigateSection, onLogout, onRequestAddPost, onOpenProfile, onSubmitGlobalSearch } =
    useAppShell();
  const viewStateScope = useViewStateScope();
  const resolvedInitialActiveListId = viewStateScope?.initialActiveListId ?? null;
  const resolvedInitialScrollTop = viewStateScope?.initialScrollTop ?? 0;
  const resolvedRememberState = viewStateScope?.onRememberState;

  const refs = {
    scrollContainerRef: useRef(null),
    asideRef: useRef(null),
  };

  const {
    lists,
    createList,
    updateList,
    removeList,
    ensureList,
    listsError,
    isLoadingLists,
  } = useUserLists();
  const { featuredSources, error: featuredSourcesError } = useFeaturedSources();
  const { showFeedback } = useFeedback();
  const { openPostDetail } = usePostInteraction();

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
    listSearchValue,
    featuredSources,
    featuredSourcesError,
  });

  // A route can point at a public list that is not the user's (opened from a
  // profile): load it so the detail view has something to show.
  useEffect(() => {
    if (!activeListId || isLoadingLists || derivedData.activeList) {
      return;
    }
    ensureList(activeListId);
  }, [activeListId, derivedData.activeList, ensureList, isLoadingLists]);

  const listsByRouteOrId = useMemo(
    () =>
      lists.reduce((index, list) => {
        if (list?.id != null) index.set(String(list.id), list);
        if (list?.routeId != null) index.set(String(list.routeId), list);
        return index;
      }, new Map()),
    [lists]
  );
  const getListById = useCallback(
    (listId) => listsByRouteOrId.get(String(listId)) ?? null,
    [listsByRouteOrId]
  );

  const { rememberState: rememberSnapshotHook, didRememberRef } = useScrollRestore({
    scrollContainerRef: refs.scrollContainerRef,
    initialScrollTop: resolvedInitialScrollTop,
    isDetailOpen: false,
    resolveScrollElement: resolveLayoutScrollElement,
  });

  useParallelAsideScroll({ asideRef: refs.asideRef, scrollContainerRef: refs.scrollContainerRef });

  const { remember: rememberSnapshot } = useRememberState({
    rememberState: rememberSnapshotHook,
    didRememberRef,
    onRememberState: resolvedRememberState,
    getBasePayload: () => ({ activeListId }),
  });

  usePersistOnUnmount({ didRememberRef, persist: rememberSnapshot });

  const addNewsFlow = useAddNewsFlow({
    getListById,
    closeListMenu,
  });
  const {
    targetList: addNewsTargetList,
    start: startAddNewsFlow,
    close: closeAddNewsFlow,
    preview: previewAddNewsFlow,
  } = addNewsFlow;

  const navigation = useListsNavigation({
    rememberSnapshot,
    didRememberRef,
    onNavigateSection,
    onRequestAddPost,
    onLogout,
    onOpenProfile,
    activeList: derivedData.activeList,
  });

  const detailActions = useListsDetailActions({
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
  const {
    handleBackToOverview: detailHandleBackToOverview,
    handleEditPost: detailHandleEditPost,
  } = detailActions;
  const {
    requestDeleteConfirm,
    requestRemoveSavedConfirm,
    closeBulkDeleteConfirm,
    openBulkDeleteConfirm,
  } = detailActions.confirms;

  const { handleOpenList } = useListsRouteState({
    setActiveListId,
    rememberSnapshot,
    onNavigatePath,
    buildListPath,
    closeListMenu,
  });

  const handleAddNewsToList = useCallback(
    (list) => startAddNewsFlow(list ?? derivedData.activeList),
    [derivedData.activeList, startAddNewsFlow]
  );
  const handleEditList = useCallback(
    (list) => {
      openEdit(list);
      closeListMenu();
    },
    [closeListMenu, openEdit]
  );
  const handleRequestDeleteList = useCallback(
    (list) => {
      requestDeleteConfirm(list);
      closeListMenu();
    },
    [closeListMenu, requestDeleteConfirm]
  );
  const handleRequestRemoveSavedList = useCallback(
    (list) => {
      requestRemoveSavedConfirm(list);
      closeListMenu();
    },
    [closeListMenu, requestRemoveSavedConfirm]
  );
  const handleCancelBulkDelete = useCallback(() => {
    cancelBulkDelete();
    closeBulkDeleteConfirm();
  }, [cancelBulkDelete, closeBulkDeleteConfirm]);
  const handleRequestBulkDeleteConfirmation = useCallback(() => {
    if (selectedListIds.size > 0) {
      openBulkDeleteConfirm(true);
    }
  }, [openBulkDeleteConfirm, selectedListIds.size]);
  const handleStartBulkDelete = useCallback(() => {
    startBulkDelete();
    closeListMenu();
  }, [closeListMenu, startBulkDelete]);
  const handleEditPost = useCallback(
    (news) => {
      detailHandleEditPost(news, onRequestAddPost, didRememberRef);
    },
    [detailHandleEditPost, didRememberRef, onRequestAddPost]
  );

  const activeListRouteId = derivedData.activeList?.routeId;
  const activeListDataId = derivedData.activeList?.id;
  const activeListOriginId = derivedData.activeList
    ? activeListRouteId ?? activeListDataId
    : activeListId;
  const activeListOriginPath = useMemo(() => buildListPath(activeListOriginId), [activeListOriginId]);

  const listDetailPostBehaviorContract = useMemo(
    () =>
      createListDetailPostBehaviorContract({
        openPostDetail,
        originPath: activeListOriginPath,
      }),
    [activeListOriginPath, openPostDetail]
  );

  const handleAsideSearchSubmit = useCallback(
    (query) => onSubmitGlobalSearch?.(query),
    [onSubmitGlobalSearch]
  );

  const handleBackToOverview = useCallback(() => {
    closeAddNewsFlow();
    detailHandleBackToOverview();
  }, [closeAddNewsFlow, detailHandleBackToOverview]);
  const listDetailContextValue = useMemo(
    () => ({
      onBack: handleBackToOverview,
      postBehaviorContract: listDetailPostBehaviorContract,
      onEditNews: handleEditPost,
      onOpenProfile: navigation.handleOpenProfile,
      onOpenMenu: toggleListMenu,
      onEditList: handleEditList,
      onDeleteList: handleRequestDeleteList,
      onRemoveSavedList: handleRequestRemoveSavedList,
      onAddNewsToList: handleAddNewsToList,
      openMenuListId,
    }),
    [
      handleAddNewsToList,
      handleBackToOverview,
      handleEditList,
      handleRequestDeleteList,
      handleRequestRemoveSavedList,
      handleEditPost,
      listDetailPostBehaviorContract,
      navigation.handleOpenProfile,
      openMenuListId,
      toggleListMenu,
    ]
  );

  const handlePreviewAddNews = useCallback(
    (news, options = {}) => previewAddNewsFlow(news, options.conversationMode),
    [previewAddNewsFlow]
  );
  const targetListRouteId = addNewsTargetList?.routeId;
  const targetListId = addNewsTargetList?.id;
  const addNewsToListPostBehaviorContract = useMemo(
    () =>
      createAddNewsToListPostBehaviorContract({
        openPostDetail,
        originPath: buildListPath(targetListRouteId ?? targetListId),
        onPreviewNews: handlePreviewAddNews,
      }),
    [handlePreviewAddNews, openPostDetail, targetListId, targetListRouteId]
  );

  const addNewsToListContextValue = useMemo(
    () => ({
      onBack: closeAddNewsFlow,
      postBehaviorContract: addNewsToListPostBehaviorContract,
      onEditNews: handleEditPost,
      onOpenProfile: navigation.handleOpenProfile,
    }),
    [
      closeAddNewsFlow,
      addNewsToListPostBehaviorContract,
      handleEditPost,
      navigation.handleOpenProfile,
    ]
  );

  return {
    activeSection,
    listsError,
    isLoadingLists,
    handleAsideSearchSubmit,
    refs,
    navigation,
    derivedData,
    detailActions,
    addNewsFlow,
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
    handleAddNewsToList,
    handleEditList,
    handleRequestDeleteList,
    handleRequestRemoveSavedList,
    handleCancelBulkDelete,
    handleRequestBulkDeleteConfirmation,
    handleStartBulkDelete,
    handleOpenList,
    rememberSnapshot,
    listDetailContextValue,
    addNewsToListContextValue,
  };
}