import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { useAppShell } from "../../../shared/contexts/AppShellContext";
import { useFeedback } from "../../../shared/contexts/FeedbackContext";
import { useFeedInteraction } from "../../../shared/contexts/FeedInteractionContext";
import { useUserLists } from "../../../features/lists/contexts/UserListsContext";
import { useViewStateScope } from "../../../shared/contexts/ViewStateScopeContext";
import useDetailSelection from "../../../shared/hooks/useDetailSelection";
import usePersistOnUnmount from "../../../shared/hooks/usePersistOnUnmount";
import useRememberState from "../../../shared/hooks/useRememberState";
import { useScrollRestore } from "../../../shared/hooks/useScrollRestore";
import useParallelAsideScroll from "../../../shared/utils/useParallelAsideScroll";
import useListContextMenu from "../hooks/useListContextMenu";
import useListEditor from "../hooks/useListEditor";
import useListSelection from "../hooks/useListSelection";
import useListsDerivedData from "./useListsDerivedData";
import useListsDetailActions from "./useListsDetailActions";
import useListsNavigation from "./useListsNavigation";
import { buildListPath } from "../../../app/next/routing/helpers/viewRouteHelpers";
import { createAddNewsToListFeedBehaviorContract } from "./AddNewsToListFeedAdapter";
import { createListDetailFeedBehaviorContract } from "./ListDetailFeedAdapter";
import { createListsFeedBehaviorContract } from "./ListsFeedAdapter";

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
  const { registerInteractionHandlers, closeFeedDetail, openFeedDetail } = useFeedInteraction();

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

  useEffect(() => {
    // Legacy bridge for external opens while ListDetail is mounted. AddNewsToList
    // and list feeds keep their embedded/routed semantics in explicit adapters.
    return registerInteractionHandlers({
      openNewsDetail: (news, options = {}) => {
        if (!news?.id) return;
        listDetailFeedBehaviorContract.onOpenDetail(news, options);
      },
    });
  }, [listDetailFeedBehaviorContract, registerInteractionHandlers]);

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
