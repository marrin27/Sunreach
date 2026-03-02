import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import layoutStyles from "../../shared/styles/AppLayout.module.css";
import threeColumnStyles from "../../shared/styles/ThreeColumnLayout.module.css";
import styles from "./Listas.module.css";
import { NavigationSidebar } from "../../components/menus/NavigationSidebar";
import { PostDetailPanel } from "../../components/feeds";
import { LISTS_FEATURED_SOURCES } from "./Listas.data";
import { getExploreParaTiTopTrends } from "../../shared/data/explore";
import ListDetail from "./ListDetail/ListDetail";
import AddNewsToListView from "./AddNewsToList";
import { useFeedback } from "../../shared/contexts/FeedbackContext";
import { PostProfileProvider } from "../../shared/contexts/PostProfileContext";
import { useUserLists } from "../../shared/contexts/UserListsContext";
import { usePostInteraction } from "../../shared/contexts/PostInteractionContext";
import { useAppShell } from "../../shared/contexts/AppShellContext";
import { SidebarActionsProvider } from "../../shared/contexts/SidebarActionsContext";
import { ListDetailProvider } from "../../shared/contexts/ListDetailContext";
import { AddNewsToListProvider } from "../../shared/contexts/AddNewsToListContext";
import { useScrollRestore } from "../../shared/hooks/useScrollRestore";
import useParallelAsideScroll from "../../shared/utils/useParallelAsideScroll";
import useRememberState from "../../shared/hooks/useRememberState";
import useDetailSelection from "../../shared/hooks/useDetailSelection";
import useConfirmAction from "../../shared/hooks/useConfirmAction";
import useViewNavigationActions from "../../shared/hooks/useViewNavigationActions";
import usePersistOnUnmount from "../../shared/hooks/usePersistOnUnmount";
import { useViewStateScope } from "../../shared/contexts/ViewStateScopeContext";
import { buildListsIndex } from "./Listas.logic";
import useListSelection from "./hooks/useListSelection";
import useListContextMenu from "./hooks/useListContextMenu";
import useListEditor from "./hooks/useListEditor";
import ListsOverviewToolbar from "./parts/ListsOverviewToolbar/ListsOverviewToolbar";
import ListsOverview from "./parts/ListsOverview/ListsOverview";
import ListasAside from "./parts/ListasAside/ListasAside";
import ListasModalHost from "./parts/ListasModalHost/ListasModalHost";

export default function ListasPage() {
  const { activeSection, onNavigateSection, onLogout, onRequestAddNews, onOpenProfile, onSubmitGlobalSearch } = useAppShell();
  const viewStateScope = useViewStateScope();
  const resolvedInitialScrollTop = viewStateScope?.initialScrollTop ?? 0;
  const resolvedInitialActiveListId = viewStateScope?.initialActiveListId ?? null;
  const resolvedInitialSelectedPostId = viewStateScope?.initialSelectedPostId ?? null;
  const resolvedRememberState = viewStateScope?.onRememberState;

  const scrollContainerRef = useRef(null);
  const asideRef = useRef(null);
  const { lists, createList, updateList, removeList } = useUserLists();
  const { showFeedback } = useFeedback();
  const { registerInteractionHandlers } = usePostInteraction();
  const listsById = useMemo(() => buildListsIndex(lists), [lists]);

  const [activeListId, setActiveListId] = useState(resolvedInitialActiveListId);
  const { selectedId: selectedPostId, setSelectedId: setSelectedPostId, detailConversationMode, openDetail, openDiscussion, closeDetail } = useDetailSelection({ initialSelectedId: resolvedInitialSelectedPostId });
  const [listSearchValue, setListSearchValue] = useState("");
  const { isBulkDeleteMode, selectedListIds, startBulkDelete, cancelBulkDelete, toggleListSelection } = useListSelection();
  const { openMenuListId, toggleListMenu, closeListMenu } = useListContextMenu();
  const { isOpen: isListEditorOpen, closeModal: closeListEditorModal, editValues, setEditValues, isCreatingList, editingList, openCreate, openEdit } = useListEditor();

  const [selectedAddNewsPost, setSelectedAddNewsPost] = useState(null);
  const [addNewsConversationMode, setAddNewsConversationMode] = useState("comentarios");
  const [addingNewsForList, setAddingNewsForList] = useState(null);

  const topExploreTrends = useMemo(() => getExploreParaTiTopTrends(), []);
  const featuredSources = useMemo(() => LISTS_FEATURED_SOURCES, []);

  const activeList = activeListId ? listsById.get(activeListId) : null;
  const selectedPost = activeList?.posts?.find((post) => post.id === selectedPostId) ?? null;

  const { rememberState: rememberSnapshotHook, didRememberRef } = useScrollRestore({ scrollContainerRef, initialScrollTop: resolvedInitialScrollTop, isDetailOpen: !!selectedPost || !!selectedAddNewsPost });
  useParallelAsideScroll({ asideRef, scrollContainerRef });

  const { remember: rememberSnapshot } = useRememberState({
    rememberState: rememberSnapshotHook,
    didRememberRef,
    onRememberState: resolvedRememberState,
    getBasePayload: () => ({ scrollTop: undefined, activeListId, selectedPostId, addingNewsForList: addingNewsForList?.id ?? null }),
  });

  usePersistOnUnmount({ didRememberRef, persist: rememberSnapshot });

  const { handleNavigate, handleAddNews, handleLogout } = useViewNavigationActions({ rememberState: rememberSnapshot, didRememberRef, onNavigateSection, onRequestAddNews, onLogout, originView: "lists", originSection: "Listas" });

  const filteredLists = useMemo(() => {
    const normalizedQuery = listSearchValue.trim().toLowerCase();
    if (!normalizedQuery) return lists;
    return lists.filter((list) => (list.name?.toLowerCase() ?? "").includes(normalizedQuery) || (list.createdBy?.displayName?.toLowerCase() ?? "").includes(normalizedQuery));
  }, [listSearchValue, lists]);

  const handleOpenProfile = useCallback((profileData) => {
    if (!profileData) return;
    const snapshot = rememberSnapshot();
    didRememberRef.current = true;
    onOpenProfile?.(profileData, { originView: "lists", originSection: "Listas", stateSnapshot: snapshot });
  }, [didRememberRef, onOpenProfile, rememberSnapshot]);

  const handleOpenList = (listId) => {
    if (isBulkDeleteMode) return;
    closeListMenu();
    setActiveListId(listId);
    setSelectedPostId(null);
    setAddingNewsForList(null);
    setSelectedAddNewsPost(null);
    if (scrollContainerRef.current) scrollContainerRef.current.scrollTop = 0;
    rememberSnapshot({ activeListId: listId, selectedPostId: null, addingNewsForList: null, scrollTop: 0 });
  };

  const handleBackToOverview = () => {
    closeListMenu();
    setActiveListId(null);
    setSelectedPostId(null);
    setAddingNewsForList(null);
    setSelectedAddNewsPost(null);
    rememberSnapshot({ activeListId: null, selectedPostId: null, addingNewsForList: null });
  };

  const handleSelectPost = useCallback((post, options = {}) => {
    if (!post) return;
    openDetail(post.id, options);
    rememberSnapshot({ selectedPostId: post.id });
  }, [openDetail, rememberSnapshot]);

  useEffect(() => registerInteractionHandlers({ openPostDetail: (post, options = {}) => post?.id && handleSelectPost(post, options) }), [handleSelectPost, registerInteractionHandlers]);

  const handleEditPost = (post) => {
    if (!post) return;
    const snapshot = rememberSnapshot();
    didRememberRef.current = true;
    onRequestAddNews?.({ originView: "lists", originSection: "Listas", stateSnapshot: snapshot, presetPost: post });
  };

  const handleAddNewsToList = (list) => {
    closeListMenu();
    const target = list ?? activeList ?? null;
    rememberSnapshot({ addingNewsForList: target?.id ?? null });
    setAddingNewsForList(target);
    setSelectedAddNewsPost(null);
  };

  const handleCloseAllModals = () => {
    closeListEditorModal();
    cancelDeleteConfirm();
    cancelRemoveSavedConfirm();
    closeListMenu();
    closeBulkDeleteConfirm();
  };

  const handleCancelBulkDelete = () => {
    cancelBulkDelete();
    closeBulkDeleteConfirm();
  };

  const { pendingValue: deleteConfirmList, isOpen: isDeleteConfirmOpen, requestConfirm: requestDeleteConfirm, cancelConfirm: cancelDeleteConfirm, confirmAction: confirmDelete } = useConfirmAction({
    onConfirm: (list) => {
      if (!list) return;
      removeList(list.id);
      if (activeListId === list.id) {
        setActiveListId(null);
        setSelectedPostId(null);
        rememberSnapshot({ activeListId: null, selectedPostId: null });
      }
      closeListMenu();
      showFeedback({ message: `Lista "${list.name}" eliminada` });
    },
  });

  const { pendingValue: removeSavedConfirmList, isOpen: isRemoveSavedConfirmOpen, requestConfirm: requestRemoveSavedConfirm, cancelConfirm: cancelRemoveSavedConfirm, confirmAction: confirmRemoveSaved } = useConfirmAction({
    onConfirm: (list) => {
      if (!list) return;
      removeList(list.id);
      if (activeListId === list.id) {
        setActiveListId(null);
        setSelectedPostId(null);
        rememberSnapshot({ activeListId: null, selectedPostId: null });
      }
      closeListMenu();
      showFeedback({ message: `Lista "${list.name}" quitada de guardadas` });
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
          setSelectedPostId(null);
        }
      });
      rememberSnapshot({ activeListId: null, selectedPostId: null });
      handleCancelBulkDelete();
    },
  });

  const handleSaveList = () => {
    if (isCreatingList) {
      const createdList = createList(editValues);
      showFeedback({ message: `Lista "${createdList.name}" creada` });
      setEditValues({ name: "", description: "", visibility: "public" });
      return;
    }
    if (editingList) {
      updateList(editingList.id, editValues);
      showFeedback({ message: `Lista "${editValues.name}" actualizada` });
      closeListEditorModal();
    }
  };

  const scrollAreaClassName = [styles.listsScrollArea, !activeList && !selectedPost ? styles.overviewScrollArea : "", activeList && !selectedPost ? styles.detailScrollArea : "", selectedPost ? styles.postDetailMode : ""].filter(Boolean).join(" ");

  const listDetailContextValue = {
    onBack: handleBackToOverview,
    onSelectPost: handleSelectPost,
    onOpenDiscussion: (post) => {
      if (!post) return;
      openDiscussion(post.id);
      rememberSnapshot({ selectedPostId: post.id });
    },
    onEditPost: handleEditPost,
    onOpenProfile: handleOpenProfile,
    onOpenMenu: toggleListMenu,
    onEditList: (list) => { openEdit(list); closeListMenu(); },
    onDeleteList: (list) => { requestDeleteConfirm(list); closeListMenu(); },
    onRemoveSavedList: (list) => { requestRemoveSavedConfirm(list); closeListMenu(); },
    onAddNewsToList: handleAddNewsToList,
    openMenuListId,
  };

  const addNewsToListContextValue = {
    onBack: () => {
      setAddingNewsForList(null);
      setSelectedAddNewsPost(null);
      rememberSnapshot({ addingNewsForList: null });
    },
    onSelectPost: (post) => {
      if (!post) return;
      setSelectedAddNewsPost(post);
      setAddNewsConversationMode("comentarios");
    },
    onOpenDiscussion: (post) => {
      if (!post) return;
      setSelectedAddNewsPost(post);
      setAddNewsConversationMode("discursion");
    },
    onEditPost: handleEditPost,
    onOpenProfile: handleOpenProfile,
  };

  return (
    <SidebarActionsProvider value={{ onNavigate: handleNavigate, onAddNews: handleAddNews, onLogout: handleLogout }}>
      <PostProfileProvider onOpenProfile={handleOpenProfile}>
        <div className={`${layoutStyles.page} ${styles.listsPage}`}>
          <div className={`${layoutStyles.layout} ${styles.listsLayout}`}>
            <NavigationSidebar className={layoutStyles.sidebarRail} />
            <div ref={scrollContainerRef} className={`${layoutStyles.contentRegion} ${threeColumnStyles.threeColumnLayout} ${styles.contentArea}`.trim()}>
              <div className={threeColumnStyles.threeColumnMain}>
                {addingNewsForList ? (
                  <section className={styles.addNewsMain} aria-label="Añadir noticias a una lista">
                    {selectedAddNewsPost ? (
                      <PostDetailPanel post={selectedAddNewsPost} onBack={() => { setSelectedAddNewsPost(null); setAddNewsConversationMode("comentarios"); }} backButtonAriaLabel="Volver a los resultados" onEditPost={handleEditPost} visibilityRootRef={scrollContainerRef} initialConversationMode={addNewsConversationMode} autoFocusComposer={addNewsConversationMode === "discursion"} />
                    ) : (
                      <AddNewsToListProvider value={addNewsToListContextValue}>
                        <AddNewsToListView targetList={addingNewsForList} />
                      </AddNewsToListProvider>
                    )}
                  </section>
                ) : (
                  <section className={styles.listsMain} aria-label="Listas guardadas">
                    <div className={styles.listsColumn}>
                      <div className={scrollAreaClassName}>
                        {selectedPost ? (
                          <PostDetailPanel className={styles.postDetailPanel} post={selectedPost} onBack={() => { closeDetail(); rememberSnapshot({ selectedPostId: null }); }} backButtonAriaLabel="Volver a la lista" onEditPost={handleEditPost} visibilityRootRef={scrollContainerRef} initialConversationMode={detailConversationMode} autoFocusComposer={detailConversationMode === "discursion"} />
                        ) : activeList ? (
                          <ListDetailProvider value={listDetailContextValue}><ListDetail list={activeList} /></ListDetailProvider>
                        ) : (
                          <>
                            <ListsOverviewToolbar
                              listSearchValue={listSearchValue}
                              onChangeSearch={setListSearchValue}
                              isBulkDeleteMode={isBulkDeleteMode}
                              selectedCount={selectedListIds.size}
                              onCancelBulkDelete={handleCancelBulkDelete}
                              onConfirmBulkDelete={() => selectedListIds.size > 0 && openBulkDeleteConfirm(true)}
                              onOpenCreateList={openCreate}
                              onStartBulkDelete={() => { startBulkDelete(); closeListMenu(); }}
                            />
                            <ListsOverview
                              lists={filteredLists}
                              isBulkDeleteMode={isBulkDeleteMode}
                              selectedListIds={selectedListIds}
                              openMenuListId={openMenuListId}
                              onOpenList={handleOpenList}
                              onToggleListSelection={toggleListSelection}
                              onToggleMenu={toggleListMenu}
                              onAddNews={handleAddNewsToList}
                              onEdit={(list) => { openEdit(list); closeListMenu(); }}
                              onDelete={(list) => { requestDeleteConfirm(list); closeListMenu(); }}
                              onRemoveSaved={(list) => { requestRemoveSavedConfirm(list); closeListMenu(); }}
                            />
                          </>
                        )}
                      </div>
                    </div>
                  </section>
                )}
              </div>

              <ListasAside
                asideRef={asideRef}
                activeSection={activeSection}
                onSubmitGlobalSearch={onSubmitGlobalSearch}
                rememberSnapshot={rememberSnapshot}
                topExploreTrends={topExploreTrends}
                handleNavigate={handleNavigate}
                featuredSources={featuredSources}
                handleOpenList={handleOpenList}
                handleOpenProfile={handleOpenProfile}
              />

              <ListasModalHost
                isListEditorOpen={isListEditorOpen}
                editingList={editingList}
                editValues={editValues}
                setEditValues={setEditValues}
                onCloseAllModals={handleCloseAllModals}
                onSaveList={handleSaveList}
                isDeleteConfirmOpen={isDeleteConfirmOpen}
                deleteConfirmList={deleteConfirmList}
                cancelDeleteConfirm={cancelDeleteConfirm}
                confirmDelete={confirmDelete}
                isRemoveSavedConfirmOpen={isRemoveSavedConfirmOpen}
                removeSavedConfirmList={removeSavedConfirmList}
                cancelRemoveSavedConfirm={cancelRemoveSavedConfirm}
                confirmRemoveSaved={confirmRemoveSaved}
                isBulkDeleteConfirmOpen={isBulkDeleteConfirmOpen}
                closeBulkDeleteConfirm={closeBulkDeleteConfirm}
                confirmBulkDelete={confirmBulkDelete}
              />
            </div>
          </div>
        </div>
      </PostProfileProvider>
    </SidebarActionsProvider>
  );
}
