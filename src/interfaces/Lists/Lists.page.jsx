import styles from "./Lists.module.css";
import { NavigationSidebar } from "@/components/menus/NavigationSidebar";
import AppThreeColumnScreen from "@/layout/AppThreeColumnScreen";
import { PostProfileProvider } from "@/components/posts/contexts/PostProfileContext";
import { SidebarActionsProvider } from "@/components/menus/NavigationSidebar/contexts/SidebarActionsContext";
import { useSidebarActionsValue } from "@/hooks/useSidebarActionsValue";
import ListsAside from "./parts/ListsAside/ListsAside";
import ListsModalHost from "./parts/ListsModalHost/ListsModalHost";
import ListsAddNewsSurface from "./parts/ListsAddNewsSurface/ListsAddNewsSurface";
import ListsDetailSurface from "./parts/ListsDetailSurface/ListsDetailSurface";
import ListsOverviewSurface from "./parts/ListsOverviewSurface/ListsOverviewSurface";
import { useListsController } from "./hooks";
import { useI18n } from "@/i18n/I18nContext";

/**
 * Lists interface.
 *
 * Composes the lists overview, list detail, add-news flow, embedded news detail,
 * aside, and modal host inside the shared three-column shell. The controller
 * owns state and route snapshots; this page only chooses the active surface.
 *
 * @param {Object} [props={}] - Page props.
 * @param {Function} [props.onNavigatePath] - Lists route navigation callback.
 * @returns {import("react").ReactElement} Lists screen.
 */
export default function ListsPage({ onNavigatePath } = {}) {
  const controller = useListsController({ onNavigatePath });
  const { t } = useI18n();

  const addingNewsForList = controller.addNewsFlow.targetList;
  const activeList = controller.derivedData.activeList;
  const listsMain = addingNewsForList ? (
    <ListsAddNewsSurface
      targetList={addingNewsForList}
      previewNews={controller.addNewsFlow.previewNews}
      conversationMode={controller.addNewsFlow.conversationMode}
      onClosePreview={controller.addNewsFlow.closePreview}
      onEditNews={controller.listDetailContextValue.onEditNews}
      visibilityRootRef={controller.refs.scrollContainerRef}
      contextValue={controller.addNewsToListContextValue}
    />
  ) : activeList ? (
    <ListsDetailSurface list={activeList} contextValue={controller.listDetailContextValue} />
  ) : (
    <ListsOverviewSurface
      listSearchValue={controller.listSearchValue}
      setListSearchValue={controller.setListSearchValue}
      isBulkDeleteMode={controller.isBulkDeleteMode}
      selectedListIds={controller.selectedListIds}
      openMenuListId={controller.openMenuListId}
      lists={controller.derivedData.filteredLists}
      isLoading={controller.isLoadingLists}
      onCancelBulkDelete={controller.handleCancelBulkDelete}
      onConfirmBulkDelete={controller.handleRequestBulkDeleteConfirmation}
      onOpenCreateList={controller.openCreate}
      onStartBulkDelete={controller.handleStartBulkDelete}
      onOpenList={controller.handleOpenList}
      onToggleListSelection={controller.toggleListSelection}
      onToggleMenu={controller.toggleListMenu}
      onAddPost={controller.handleAddNewsToList}
      onEdit={controller.handleEditList}
      onDelete={controller.handleRequestDeleteList}
      onRemoveSaved={controller.handleRequestRemoveSavedList}
    />
  );
  
  const listsAside = (
    <ListsAside
      activeSection={controller.activeSection}
      onAsideSearchSubmit={controller.handleAsideSearchSubmit}
      rememberSnapshot={controller.rememberSnapshot}
      topExploreTrends={controller.derivedData.topExploreTrends}
      onNavigate={controller.navigation.handleNavigate}
      featuredSources={controller.derivedData.featuredSources}
      featuredSourcesError={controller.derivedData.featuredSourcesError}
      handleOpenList={controller.handleOpenList}
      onOpenProfile={controller.navigation.handleOpenProfile}
    />
  );
  const listsMainWithError = (
    <>
      {controller.listsError ? (
        <p role="alert">{t("lists.errors.loadFailed", {}, "Could not load lists.")}</p>
      ) : null}
      {listsMain}
    </>
  );

  const sidebarActions = useSidebarActionsValue({
    onNavigate: controller.navigation.handleNavigate,
    onAddPost: controller.navigation.handleAddPost,
    onLogout: controller.navigation.handleLogout,
  });

  return (
    <SidebarActionsProvider value={sidebarActions}>
      <PostProfileProvider onOpenProfile={controller.navigation.handleOpenProfile}>
        <AppThreeColumnScreen
          sidebar={<NavigationSidebar />}
          main={listsMainWithError}
          aside={listsAside}
          scrollContainerRef={controller.refs.scrollContainerRef}
          asideRef={controller.refs.asideRef}
          layoutClassName={styles.listsLayout}
          contentClassName={styles.contentArea}
          asideClassName={styles.asideRail}
        />

        <ListsModalHost
          isListEditorOpen={controller.isListEditorOpen}
          editingList={controller.editingList}
          editValues={controller.editValues}
          setEditValues={controller.setEditValues}
          onCloseAllModals={controller.detailActions.handleCloseAllModals}
          onSaveList={controller.detailActions.handleSaveList}
          isDeleteConfirmOpen={controller.detailActions.confirms.isDeleteConfirmOpen}
          deleteConfirmList={controller.detailActions.confirms.deleteConfirmList}
          cancelDeleteConfirm={controller.detailActions.confirms.cancelDeleteConfirm}
          confirmDelete={controller.detailActions.confirms.confirmDelete}
          isRemoveSavedConfirmOpen={controller.detailActions.confirms.isRemoveSavedConfirmOpen}
          removeSavedConfirmList={controller.detailActions.confirms.removeSavedConfirmList}
          cancelRemoveSavedConfirm={controller.detailActions.confirms.cancelRemoveSavedConfirm}
          confirmRemoveSaved={controller.detailActions.confirms.confirmRemoveSaved}
          isBulkDeleteConfirmOpen={controller.detailActions.confirms.isBulkDeleteConfirmOpen}
          closeBulkDeleteConfirm={controller.detailActions.confirms.closeBulkDeleteConfirm}
          confirmBulkDelete={controller.detailActions.confirms.confirmBulkDelete}
        />
      </PostProfileProvider>
    </SidebarActionsProvider>
  );
}
