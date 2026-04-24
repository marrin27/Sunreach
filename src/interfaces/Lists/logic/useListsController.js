import { useCallback, useEffect, useRef, useState } from "react";

import { useAppShell } from "../../../shared/contexts/AppShellContext";
import { useFeedback } from "../../../shared/contexts/FeedbackContext";
import { useFeedInteraction } from "../../../shared/contexts/FeedInteractionContext";
import { useUserLists } from "../../../shared/contexts/UserListsContext";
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
<<<<<<< HEAD
import { buildListPath } from "../../../platform/next/routing/helpers/viewRouteHelpers";
=======
import { buildListPath } from "../../../app/next/routing/helpers/viewRouteHelpers";
>>>>>>> improving_ui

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

  useEffect(() => {
    return registerInteractionHandlers({
      openNewsDetail: (news, options = {}) => {
        if (!news?.id) return;
        openFeedDetail?.({ entityType: "news", entity: news, options });
        detailActions.handleSelectNews(news, options);
      },
    });
  }, [detailActions, openFeedDetail, registerInteractionHandlers]);

  const listDetailContextValue = {
    onBack: detailActions.handleBackToOverview,
    onSelectNews: (news, options = {}) => {
      if (!news?.id) return;
      openFeedDetail?.({ entityType: "news", entity: news, options });
      detailActions.handleSelectNews(news, options);
    },
    onOpenDiscussion: (news) => {
      if (!news) return;
      openFeedDetail?.({
        entityType: "news",
        entity: news,
        options: { conversationMode: "discursion" },
      });
      detailActions.openDiscussion(news.id);
      rememberSnapshot({ selectedNewsId: news.id });
    },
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
    onSelectNews: (news) => {
      if (!news) return;
      detailActions.setLocalSelectedAddNewsNews(news);
      detailActions.setLocalAddNewsConversationMode("comentarios");
    },
    onOpenDiscussion: (news) => {
      if (!news) return;
      detailActions.setLocalSelectedAddNewsNews(news);
      detailActions.setLocalAddNewsConversationMode("discursion");
    },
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
    listDetailContextValue,
    addNewsToListContextValue,
    handleCloseSelectedNewsDetail,
  };
}
