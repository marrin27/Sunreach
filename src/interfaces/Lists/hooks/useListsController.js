import { useCallback, useMemo, useRef, useState } from "react";

import { useAppShell } from "@/application/appShell/context/AppShellContext";
import { useFeedback } from "@/components/feedback/context/FeedbackContext";
import { usePostInteraction } from "@/components/posts/behavior/context/PostInteractionContext";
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
import useListsDerivedData from "./useListsDerivedData";
import useListsDetailActions from "./useListsDetailActions";
import useListsNavigation from "./useListsNavigation";
import useListsRouteState from "./useListsRouteState";
import useFeaturedSources from "@/features/lists/hooks/useFeaturedSources";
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

  const { lists, createList, updateList, removeList } = useUserLists();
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

  const { handleOpenList } = useListsRouteState({
    setActiveListId,
    rememberSnapshot,
    onNavigatePath,
    buildListPath,
    closeListMenu,
  });

  const handleEditPost = useCallback(
    (news) => {
      detailActions.handleEditPost(news, onRequestAddPost, didRememberRef);
    },
    [detailActions, didRememberRef, onRequestAddPost]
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
    onEditNews: handleEditPost,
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
    onEditNews: handleEditPost,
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