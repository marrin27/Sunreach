import { useCallback, useMemo, useRef, useState } from "react";

import { useAppShell } from "@/application/appShell/context/AppShellContext";
import { useFeedback } from "@/components/feedback/context/FeedbackContext";
import { useFeedInteraction } from "@/components/feeds/behavior/context/FeedInteractionContext";
import { useUserLists } from "../../../features/lists/contexts/UserListsContext";
import { useViewStateScope } from "@/application/state/context/ViewStateScopeContext";
import useDetailSelection from "../../../hooks/useDetailSelection";
import usePersistOnUnmount from "../../../hooks/usePersistOnUnmount";
import useRememberState from "../../../hooks/useRememberState";
import { useScrollRestore } from "../../../hooks/useScrollRestore";
import useParallelAsideScroll from "../../../hooks/useParallelAsideScroll";
import useListContextMenu from "../hooks/useListContextMenu";
import useListEditor from "../hooks/useListEditor";
import useListSelection from "../hooks/useListSelection";
import useListsDerivedData from "./useListsDerivedData";
import useListsDetailActions from "./useListsDetailActions";
import useListsNavigation from "./useListsNavigation";
import { buildListPath } from "@/application/routing/viewPaths";
import { createAddNewsToListFeedBehaviorContract } from "../adapters/AddNewsToListFeedAdapter";
import { createListDetailFeedBehaviorContract } from "../adapters/ListDetailFeedAdapter";
import { createListsFeedBehaviorContract } from "../adapters/ListsFeedAdapter";

/**
 * Coordinates the Lists interface state, route snapshots, modal state, and feed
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
 * @returns {object} Lists page state, refs, handlers, modal state, and feed
 * behavior contracts consumed by the page and its detail contexts.
 */
export default function useListsController({ onNavigatePath } = {}) {
  const { activeSection, onNavigateSection, onLogout, onRequestAddNews, onOpenProfile, onSubmitGlobalSearch } =
    useAppShell();
  const viewStateScope = useViewStateScope();
  const resolvedInitialScrollTop = viewStateScope?.initialScrollTop ?? 0;
  const resolvedInitialActiveListId = viewStateScope?.initialActiveListId ?? null;
  const resolvedInitialSelectedNewsId = viewStateScope?.initialSelectedNewsId ?? null;
  const resolvedRememberState = viewStateScope?.onRememberState;

  const refs = {
    scrollContainerRef: useRef(null),
    asideRef: useRef(null),
  };

  const { lists, createList, updateList, removeList } = useUserLists();
  const { showFeedback } = useFeedback();
  const { closeFeedDetail, openFeedDetail } = useFeedInteraction();

  const [activeListId, setActiveListId] = useState(resolvedInitialActiveListId);
  const {
    selectedId: selectedNewsId,
    setSelectedId: setSelectedNewsId,
    detailConversationMode,
    openDetail,
    openDiscussion,
    closeDetail,
  } = useDetailSelection({ initialSelectedId: resolvedInitialSelectedNewsId });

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
    selectedNewsId,
    listSearchValue,
  });

  const { rememberState: rememberSnapshotHook, didRememberRef } = useScrollRestore({
    scrollContainerRef: refs.scrollContainerRef,
    initialScrollTop: resolvedInitialScrollTop,
    isDetailOpen: !!derivedData.selectedNews,
  });

  useParallelAsideScroll({ asideRef: refs.asideRef, scrollContainerRef: refs.scrollContainerRef });

  const { remember: rememberSnapshot } = useRememberState({
    rememberState: rememberSnapshotHook,
    didRememberRef,
    onRememberState: resolvedRememberState,
    getBasePayload: () => ({ scrollTop: undefined, activeListId, selectedNewsId }),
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
    setEditValues,
    setSelectedNewsId,
    showFeedback,
    updateList,
    cancelBulkDelete,
  });

  const handleOpenList = useCallback(
    (listId) => {
      closeListMenu();
      onNavigatePath?.(buildListPath(listId));
      setActiveListId(listId);
      setSelectedNewsId(null);
      // Opening a list is both a route change and a state change. Persist a
      // top-of-detail snapshot so returning does not restore overview scroll.
      rememberSnapshot({ activeListId: listId, selectedNewsId: null, scrollTop: 0 });
    },
    [closeListMenu, onNavigatePath, rememberSnapshot, setSelectedNewsId]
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

  const listDetailFeedBehaviorContract = useMemo(
    () =>
      createListDetailFeedBehaviorContract({
        openFeedDetail,
        originPath: activeListOriginPath,
        onFallbackDetail: detailActions.handleSelectNews,
        // Keep local selected-news state synchronized even when routed detail
        // succeeds, because the same controller also renders embedded fallback.
        afterOpen: (news, options = {}) => {
          detailActions.handleSelectNews(news, options);
        },
      }),
    [activeListOriginPath, detailActions, openFeedDetail]
  );

  const listsFeedBehaviorContract = useMemo(
    () =>
      createListsFeedBehaviorContract({
        onOpenList: (list) => handleOpenList(list?.routeId ?? list?.id),
        onOpenProfile: navigation.handleOpenProfile,
      }),
    [handleOpenList, navigation.handleOpenProfile]
  );

  const handleAsideSearchSubmit = useCallback(
    (query) => onSubmitGlobalSearch?.(query),
    [onSubmitGlobalSearch]
  );

  // ListDetailFeedAdapter handles card-click via feedBehaviorContract.onOpenDetail.
  // External opens fall through to openFeedDetail routed in the provider.
  // AddNewsToList keeps embedded preview via AddNewsToListFeedAdapter.

  // Context keeps ListDetail parts independent from Lists.page while avoiding a
  // long prop chain through the header and news sections.
  const listDetailContextValue = {
    onBack: detailActions.handleBackToOverview,
    feedBehaviorContract: listDetailFeedBehaviorContract,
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

  const addNewsToListFeedBehaviorContract = useMemo(
    () =>
      createAddNewsToListFeedBehaviorContract({
        openFeedDetail,
        originPath: buildListPath(detailActions.addNewsState.addingNewsForList?.routeId ?? detailActions.addNewsState.addingNewsForList?.id),
        onPreviewNews: (news, options = {}) => {
          // Add-news search results preview locally instead of taking over the
          // whole Lists route; the target list must remain in context.
          detailActions.setLocalSelectedAddNewsNews(news);
          detailActions.setLocalAddNewsConversationMode(
            options.conversationMode === "discursion" ? "discursion" : "comentarios"
          );
        },
      }),
    [detailActions, openFeedDetail]
  );

  const handleCloseSelectedNewsDetail = useCallback(() => {
    closeFeedDetail?.();
    detailActions.closeDetail();
    rememberSnapshot({ selectedNewsId: null });
  }, [closeFeedDetail, detailActions, rememberSnapshot]);

  const addNewsToListContextValue = {
    onBack: () => {
      // Leaving add-news clears both the target list and any local preview state.
      detailActions.setLocalAddingNewsForList(null);
      detailActions.setLocalSelectedAddNewsNews(null);
      rememberSnapshot({ addingNewsForList: null });
    },
    feedBehaviorContract: addNewsToListFeedBehaviorContract,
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
    selectedNewsId,
    setSelectedNewsId,
    detailConversationMode,
    rememberSnapshot,
    listsFeedBehaviorContract,
    listDetailContextValue,
    addNewsToListContextValue,
    handleCloseSelectedNewsDetail,
  };
}
