import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAppShell } from "../../../shared/contexts/AppShellContext";
import { useFeedback } from "../../../shared/contexts/FeedbackContext";
import { usePostInteraction } from "../../../shared/contexts/PostInteractionContext";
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
import useListasDerivedData from "./useListasDerivedData";
import useListasDetailActions from "./useListasDetailActions";
import useListasNavigation from "./useListasNavigation";
import { buildListPath } from "../../../app/router/routeHelpers";

export default function useListasController() {
  const navigate = useNavigate();
  const { activeSection, onNavigateSection, onLogout, onRequestAddNews, onOpenProfile, onSubmitGlobalSearch } =
    useAppShell();
  const viewStateScope = useViewStateScope();
  const resolvedInitialScrollTop = viewStateScope?.initialScrollTop ?? 0;
  const resolvedInitialActiveListId = viewStateScope?.initialActiveListId ?? null;
  const resolvedInitialSelectedPostId = viewStateScope?.initialSelectedPostId ?? null;
  const resolvedRememberState = viewStateScope?.onRememberState;

  const refs = {
    scrollContainerRef: useRef(null),
    asideRef: useRef(null),
  };

  const { lists, createList, updateList, removeList } = useUserLists();
  const { showFeedback } = useFeedback();
  const { registerInteractionHandlers, closeFeedDetail, openFeedDetail } = usePostInteraction();

  const [activeListId, setActiveListId] = useState(resolvedInitialActiveListId);
  const {
    selectedId: selectedPostId,
    setSelectedId: setSelectedPostId,
    detailConversationMode,
    openDetail,
    openDiscussion,
    closeDetail,
  } = useDetailSelection({ initialSelectedId: resolvedInitialSelectedPostId });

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

  const derivedData = useListasDerivedData({
    lists,
    activeListId,
    selectedPostId,
    listSearchValue,
  });

  const { rememberState: rememberSnapshotHook, didRememberRef } = useScrollRestore({
    scrollContainerRef: refs.scrollContainerRef,
    initialScrollTop: resolvedInitialScrollTop,
    isDetailOpen: !!derivedData.selectedPost,
  });

  useParallelAsideScroll({ asideRef: refs.asideRef, scrollContainerRef: refs.scrollContainerRef });

  const { remember: rememberSnapshot } = useRememberState({
    rememberState: rememberSnapshotHook,
    didRememberRef,
    onRememberState: resolvedRememberState,
    getBasePayload: () => ({ scrollTop: undefined, activeListId, selectedPostId }),
  });

  usePersistOnUnmount({ didRememberRef, persist: rememberSnapshot });

  const navigation = useListasNavigation({
    rememberSnapshot,
    didRememberRef,
    onNavigateSection,
    onRequestAddNews,
    onLogout,
    onOpenProfile,
    activeList: derivedData.activeList,
  });

  const detailActions = useListasDetailActions({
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
    removeList,
    rememberSnapshot,
    selectedListIds,
    setActiveListId,
    setEditValues,
    setSelectedPostId,
    showFeedback,
    updateList,
    cancelBulkDelete,
  });

  const handleOpenList = useCallback(
    (listId) => {
      closeListMenu();
      const targetList = lists.find((list) => list.id === listId);
      const ownerHandle = targetList?.createdBy?.handle ?? null;
      navigate(buildListPath(listId, ownerHandle));
      setActiveListId(listId);
      setSelectedPostId(null);
      rememberSnapshot({
        activeListId: listId,
        routeOwnerHandle: ownerHandle,
        selectedPostId: null,
        scrollTop: 0,
      });
    },
    [closeListMenu, lists, navigate, rememberSnapshot, setSelectedPostId]
  );

  const handleEditPost = useCallback(
    (post) => {
      detailActions.handleEditPost(post, onRequestAddNews, didRememberRef);
    },
    [detailActions, didRememberRef, onRequestAddNews]
  );

  useEffect(() => {
    return registerInteractionHandlers({
      openPostDetail: (post, options = {}) => {
        if (!post?.id) return;
        openFeedDetail?.({ entityType: "post", entity: post, options });
        detailActions.handleSelectPost(post, options);
      },
    });
  }, [detailActions, openFeedDetail, registerInteractionHandlers]);

  const listDetailContextValue = {
    onBack: detailActions.handleBackToOverview,
    onSelectPost: (post, options = {}) => {
      if (!post?.id) return;
      openFeedDetail?.({ entityType: "post", entity: post, options });
      detailActions.handleSelectPost(post, options);
    },
    onOpenDiscussion: (post) => {
      if (!post) return;
      openFeedDetail?.({
        entityType: "post",
        entity: post,
        options: { conversationMode: "discursion" },
      });
      detailActions.openDiscussion(post.id);
      rememberSnapshot({ selectedPostId: post.id });
    },
    onEditPost: handleEditPost,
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

  const handleCloseSelectedPostDetail = useCallback(() => {
    closeFeedDetail?.();
    detailActions.closeDetail();
    rememberSnapshot({ selectedPostId: null });
  }, [closeFeedDetail, detailActions, rememberSnapshot]);

  const addNewsToListContextValue = {
    onBack: () => {
      detailActions.setLocalAddingNewsForList(null);
      detailActions.setLocalSelectedAddNewsPost(null);
      rememberSnapshot({ addingNewsForList: null });
    },
    onSelectPost: (post) => {
      if (!post) return;
      detailActions.setLocalSelectedAddNewsPost(post);
      detailActions.setLocalAddNewsConversationMode("comentarios");
    },
    onOpenDiscussion: (post) => {
      if (!post) return;
      detailActions.setLocalSelectedAddNewsPost(post);
      detailActions.setLocalAddNewsConversationMode("discursion");
    },
    onEditPost: handleEditPost,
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
    selectedPostId,
    setSelectedPostId,
    detailConversationMode,
    rememberSnapshot,
    listDetailContextValue,
    addNewsToListContextValue,
    handleCloseSelectedPostDetail,
  };
}
