import styles from "./Lists.module.css";
import { NavigationSidebar } from "../../components/menus/NavigationSidebar";
import { NewsDetailPanel } from "../../components/feeds";
import AppThreeColumnScreen from "../../shared/layout/AppThreeColumnScreen";
import ListDetail from "./ListDetail";
import AddNewsToListView from "./AddNewsToList";
import { NewsProfileProvider } from "../../shared/contexts/NewsProfileContext";
import { SidebarActionsProvider } from "../../shared/contexts/SidebarActionsContext";
import { useI18n } from "../../shared/contexts/I18nContext";
import { ListDetailProvider } from "./contexts/ListDetailContext";
import { AddNewsToListProvider } from "./contexts/AddNewsToListContext";
import ListsOverviewToolbar from "./parts/ListsOverviewToolbar/ListsOverviewToolbar";
import ListsOverview from "./parts/ListsOverview/ListsOverview";
import ListsAside from "./parts/ListsAside/ListsAside";
import ListsModalHost from "./parts/ListsModalHost/ListsModalHost";
import { useListsController } from "./logic";

export default function ListasPage({ onNavigatePath } = {}) {
  const { t } = useI18n();
  const controller = useListsController({ onNavigatePath });

  const addingNewsForList = controller.detailActions.addNewsState.addingNewsForList;
  const selectedAddNewsNews = controller.detailActions.addNewsState.selectedAddNewsNews;

  const scrollAreaClassName = [
    styles.listsScrollArea,
    !controller.derivedData.activeList && !controller.derivedData.selectedNews ? styles.overviewScrollArea : "",
    controller.derivedData.activeList && !controller.derivedData.selectedNews ? styles.detailScrollArea : "",
    controller.derivedData.selectedNews ? styles.newsDetailMode : "",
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
      <NewsProfileProvider onOpenProfile={controller.navigation.handleOpenProfile}>
        <AppThreeColumnScreen
          sidebar={<NavigationSidebar />}
          main={
            addingNewsForList ? (
              <section className={styles.addNewsMain} aria-label={t("lists.addNewsMainSectionLabel", {}, "Añadir noticias a una lista")}>
                {selectedAddNewsNews ? (
                  <NewsDetailPanel
                    news={selectedAddNewsNews}
                    onBack={() => {
                      controller.detailActions.setLocalSelectedAddNewsNews(null);
                      controller.detailActions.setLocalAddNewsConversationMode("comentarios");
                    }}
                    backButtonAriaLabel="Volver a los resultados"
                    onEditNews={controller.listDetailContextValue.onEditNews}
                    visibilityRootRef={controller.refs.scrollContainerRef}
                    initialConversationMode={controller.detailActions.addNewsState.addNewsConversationMode}
                    autoFocusComposer={controller.detailActions.addNewsState.addNewsConversationMode === "discursion"}
                  />
                ) : (
                  <AddNewsToListProvider value={controller.addNewsToListContextValue}>
                    <AddNewsToListView targetList={addingNewsForList} />
                  </AddNewsToListProvider>
                )}
              </section>
            ) : (
              <section className={styles.listsMain} aria-label={t("lists.savedListsMainSectionLabel", {}, "Listas guardadas")}>
                <div className={styles.listsColumn}>
                  <div className={scrollAreaClassName}>
                    {controller.derivedData.selectedNews ? (
                      <NewsDetailPanel
                        className={styles.newsDetailPanel}
                        news={controller.derivedData.selectedNews}
                        onBack={controller.handleCloseSelectedNewsDetail}
                        backButtonAriaLabel="Volver a la lista"
                        onEditNews={controller.listDetailContextValue.onEditNews}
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
            )
          }
          aside={
            <ListsAside
              activeSection={controller.activeSection}
              onSubmitGlobalSearch={controller.onSubmitGlobalSearch}
              rememberSnapshot={controller.rememberSnapshot}
              topExploreTrends={controller.derivedData.topExploreTrends}
              handleNavigate={controller.navigation.handleNavigate}
              featuredSources={controller.derivedData.featuredSources}
              handleOpenList={controller.handleOpenList}
              handleOpenProfile={controller.navigation.handleOpenProfile}
            />
          }
          scrollContainerRef={controller.refs.scrollContainerRef}
          asideRef={controller.refs.asideRef}
          pageClassName={styles.listsPage}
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
      </NewsProfileProvider>
    </SidebarActionsProvider>
  );
}
