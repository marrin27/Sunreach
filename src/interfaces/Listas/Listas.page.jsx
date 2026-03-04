import layoutStyles from "../../shared/styles/AppLayout.module.css";
import threeColumnStyles from "../../shared/styles/ThreeColumnLayout.module.css";
import styles from "./Listas.module.css";
import { NavigationSidebar } from "../../components/menus/NavigationSidebar";
import { PostDetailPanel } from "../../components/feeds";
import ListDetail from "./ListDetail/ListDetail";
import AddNewsToListView from "./AddNewsToList";
import { PostProfileProvider } from "../../shared/contexts/PostProfileContext";
import { SidebarActionsProvider } from "../../shared/contexts/SidebarActionsContext";
import { ListDetailProvider } from "../../shared/contexts/ListDetailContext";
import { AddNewsToListProvider } from "../../shared/contexts/AddNewsToListContext";
import ListsOverviewToolbar from "./parts/ListsOverviewToolbar/ListsOverviewToolbar";
import ListsOverview from "./parts/ListsOverview/ListsOverview";
import ListasAside from "./parts/ListasAside/ListasAside";
import ListasModalHost from "./parts/ListasModalHost/ListasModalHost";
import useListasController from "./logic/useListasController";

export default function ListasPage() {
  const controller = useListasController();

  const addingNewsForList = controller.detailActions.addNewsState.addingNewsForList;
  const selectedAddNewsPost = controller.detailActions.addNewsState.selectedAddNewsPost;

  const scrollAreaClassName = [
    styles.listsScrollArea,
    !controller.derivedData.activeList && !controller.derivedData.selectedPost ? styles.overviewScrollArea : "",
    controller.derivedData.activeList && !controller.derivedData.selectedPost ? styles.detailScrollArea : "",
    controller.derivedData.selectedPost ? styles.postDetailMode : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <SidebarActionsProvider
      value={{
        onNavigate: controller.navigation.handleNavigate,
        onAddNews: controller.navigation.handleAddNews,
        onLogout: controller.navigation.handleLogout,
      }}
    >
      <PostProfileProvider onOpenProfile={controller.navigation.handleOpenProfile}>
        <div className={`${layoutStyles.page} ${styles.listsPage}`}>
          <div className={`${layoutStyles.layout} ${styles.listsLayout}`}>
            <NavigationSidebar className={layoutStyles.sidebarRail} />
            <div
              ref={controller.refs.scrollContainerRef}
              className={`${layoutStyles.contentRegion} ${threeColumnStyles.threeColumnLayout} ${styles.contentArea}`.trim()}
            >
              <div className={threeColumnStyles.threeColumnMain}>
                {addingNewsForList ? (
                  <section className={styles.addNewsMain} aria-label="Añadir noticias a una lista">
                    {selectedAddNewsPost ? (
                      <PostDetailPanel
                        post={selectedAddNewsPost}
                        onBack={() => {
                          controller.detailActions.setLocalSelectedAddNewsPost(null);
                          controller.detailActions.setLocalAddNewsConversationMode("comentarios");
                        }}
                        backButtonAriaLabel="Volver a los resultados"
                        onEditPost={controller.listDetailContextValue.onEditPost}
                        visibilityRootRef={controller.refs.scrollContainerRef}
                        initialConversationMode={controller.detailActions.addNewsState.addNewsConversationMode}
                        autoFocusComposer={
                          controller.detailActions.addNewsState.addNewsConversationMode === "discursion"
                        }
                      />
                    ) : (
                      <AddNewsToListProvider value={controller.addNewsToListContextValue}>
                        <AddNewsToListView targetList={addingNewsForList} />
                      </AddNewsToListProvider>
                    )}
                  </section>
                ) : (
                  <section className={styles.listsMain} aria-label="Listas guardadas">
                    <div className={styles.listsColumn}>
                      <div className={scrollAreaClassName}>
                        {controller.derivedData.selectedPost ? (
                          <PostDetailPanel
                            className={styles.postDetailPanel}
                            post={controller.derivedData.selectedPost}
                            onBack={() => {
                              controller.detailActions.closeDetail();
                              controller.rememberSnapshot({ selectedPostId: null });
                            }}
                            backButtonAriaLabel="Volver a la lista"
                            onEditPost={controller.listDetailContextValue.onEditPost}
                            visibilityRootRef={controller.refs.scrollContainerRef}
                            initialConversationMode={controller.detailConversationMode}
                            autoFocusComposer={controller.detailConversationMode === "discursion"}
                          />
                        ) : controller.derivedData.activeList ? (
                          <ListDetailProvider value={controller.listDetailContextValue}>
                            <ListDetail list={controller.derivedData.activeList} />
                          </ListDetailProvider>
                        ) : (
                          <>
                            <ListsOverviewToolbar
                              listSearchValue={controller.listSearchValue}
                              onChangeSearch={controller.setListSearchValue}
                              isBulkDeleteMode={controller.isBulkDeleteMode}
                              selectedCount={controller.selectedListIds.size}
                              onCancelBulkDelete={() => {
                                controller.cancelBulkDelete();
                                controller.detailActions.confirms.closeBulkDeleteConfirm();
                              }}
                              onConfirmBulkDelete={() =>
                                controller.selectedListIds.size > 0 &&
                                controller.detailActions.confirms.openBulkDeleteConfirm(true)
                              }
                              onOpenCreateList={controller.openCreate}
                              onStartBulkDelete={() => {
                                controller.startBulkDelete();
                                controller.closeListMenu();
                              }}
                            />
                            <ListsOverview
                              lists={controller.derivedData.filteredLists}
                              isBulkDeleteMode={controller.isBulkDeleteMode}
                              selectedListIds={controller.selectedListIds}
                              openMenuListId={controller.openMenuListId}
                              onOpenList={controller.handleOpenList}
                              onToggleListSelection={controller.toggleListSelection}
                              onToggleMenu={controller.toggleListMenu}
                              onAddNews={controller.detailActions.handleAddNewsToList}
                              onEdit={(list) => {
                                controller.openEdit(list);
                                controller.closeListMenu();
                              }}
                              onDelete={(list) => {
                                controller.detailActions.confirms.requestDeleteConfirm(list);
                                controller.closeListMenu();
                              }}
                              onRemoveSaved={(list) => {
                                controller.detailActions.confirms.requestRemoveSavedConfirm(list);
                                controller.closeListMenu();
                              }}
                            />
                          </>
                        )}
                      </div>
                    </div>
                  </section>
                )}
              </div>

              <ListasAside
                asideRef={controller.refs.asideRef}
                activeSection={controller.activeSection}
                onSubmitGlobalSearch={controller.onSubmitGlobalSearch}
                rememberSnapshot={controller.rememberSnapshot}
                topExploreTrends={controller.derivedData.topExploreTrends}
                handleNavigate={controller.navigation.handleNavigate}
                featuredSources={controller.derivedData.featuredSources}
                handleOpenList={controller.handleOpenList}
                handleOpenProfile={controller.navigation.handleOpenProfile}
              />

              <ListasModalHost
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
            </div>
          </div>
        </div>
      </PostProfileProvider>
    </SidebarActionsProvider>
  );
}
