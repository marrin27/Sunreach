import layoutStyles from "../../shared/styles/AppLayout.module.css";
import threeColumnStyles from "../../shared/styles/ThreeColumnLayout.module.css";
import styles from "./Foros.module.css";
import shared from "../../shared/styles/PageScaffold.module.css";
import { NavigationSidebar } from "../../components/menus/NavigationSidebar";
import AsideSearch from "../../components/aside/AsideSearch";
import { TrendPanel } from "../../components/aside/TrendPanel";
import FeaturedSourcesPanel from "../../components/aside/FeaturedSourcesPanel";
import { FEED_ITEM_TYPE, FeedItemList, PostDetailPanel } from "../../components/feeds";
import EntityFilterBar from "../../components/uiUtils/EntityFilterBar";
import EntityEditorModal, { EntityEditorForm, EditorField } from "../../components/modals/EntityEditorModal";
import entityEditorPatterns from "../../shared/styles/EntityEditorPatterns.module.css";
import { MediaCropModal } from "../../components/modals/MediaCropModal";
import ContextNoticeBar from "../../components/uiUtils/ContextNoticeBar";
import { LIMITS } from "../../shared/config/constants";
import ForumDetailView from "./ForumDetail";
import { ForumProfileProvider } from "../../shared/contexts/ForumProfileContext";
import { ForumDetailProvider } from "../../shared/contexts/ForumDetailContext";
import { SidebarActionsProvider } from "../../shared/contexts/SidebarActionsContext";
import { ForosTopControls } from "./parts/ForosTopControls";
import { ForumList } from "./parts/ForumList";
import { useForosController } from "./Foros.logic";

const buildCropImageStyle = (crop) => {
  if (!crop?.rect) {
    return undefined;
  }

  const centerX = (crop.rect.x + crop.rect.width / 2) * 100;
  const centerY = (crop.rect.y + crop.rect.height / 2) * 100;
  const style = {
    objectPosition: `${centerX}% ${centerY}%`,
  };

  if (crop.zoom && crop.zoom !== 1) {
    style.transform = `scale(${crop.zoom})`;
  }

  return style;
};

export default function ForosPage(props) {
  const controller = useForosController(props);
  const { refs, topExploreTrends, featuredSources, forosMainTabs, forosTopicFilters, navigation, filters, detailSelection, editorState } = controller;

  return (
    <SidebarActionsProvider
      value={{
        onNavigate: navigation.handleNavigate,
        onAddNews: navigation.handleAddNews,
        onLogout: navigation.handleLogout,
      }}
    >
      <div className={`${layoutStyles.page} ${shared.page}`}>
        <div className={`${layoutStyles.layout} ${shared.layout}`}>
          <NavigationSidebar className={layoutStyles.sidebarRail} />

          <ForumProfileProvider onOpenProfile={navigation.handleOpenProfile}>
            <div
              ref={refs.scrollContainerRef}
              className={`${layoutStyles.contentRegion} ${threeColumnStyles.threeColumnLayout} ${styles.contentArea}`.trim()}
            >
              <div className={threeColumnStyles.threeColumnMain}>
                <section className={styles.forosFeed} aria-label="Foros">
                  <div className={shared.scrollArea}>
                    {detailSelection.activeForum ? (
                      <ForumDetailProvider value={detailSelection.forumDetailContextValue}>
                        <ForumDetailView forum={detailSelection.activeForum} />
                      </ForumDetailProvider>
                    ) : detailSelection.selectedHomePost ? (
                      <PostDetailPanel
                        post={detailSelection.selectedHomePost}
                        backButtonAriaLabel="Volver al inicio de foros"
                        onBack={detailSelection.handleCloseHomeFeedPostDetail}
                        visibilityRootRef={refs.scrollContainerRef}
                        initialConversationMode={detailSelection.postDetailConversationMode}
                        autoFocusComposer={detailSelection.postDetailConversationMode === "discursion"}
                      />
                    ) : (
                      <>
                        <ForosTopControls
                          activeTab={filters.activeTab}
                          activeTopicFilter={filters.activeTopicFilter}
                          forosMainTabs={forosMainTabs}
                          forosTopicFilters={forosTopicFilters}
                          handleOpenCreateForumModal={detailSelection.handleOpenCreateForumModal}
                          handleSearchSubmit={filters.handleSearchSubmit}
                          handleSelectTab={filters.handleSelectTab}
                          searchValue={filters.searchValue}
                          setActiveTopicFilter={filters.setActiveTopicFilter}
                          setSearchValue={filters.setSearchValue}
                          searchMaxLength={LIMITS.searchMaxLength}
                        />

                        {filters.forumLimitNotice ? (
                          <ContextNoticeBar
                            text={filters.forumLimitNotice}
                            actionLabel="Cerrar"
                            actionAriaLabel="Cerrar aviso"
                            onAction={filters.clearForumLimitNotice}
                          />
                        ) : null}

                        {filters.submittedSearchQuery ? (
                          <ForumList
                            forums={detailSelection.searchedForums}
                            showRoleChip={filters.activeTab !== "sugeridos"}
                            getCurrentRoleLabel={filters.getCurrentRoleLabel}
                            handleOpenForumDetail={detailSelection.handleOpenForumDetail}
                            handleOpenProfile={navigation.handleOpenProfile}
                          />
                        ) : filters.activeTab === "inicio" ? (
                          <>
                            <EntityFilterBar
                              items={filters.feedForumItems}
                              activeId={filters.activeForumFeedId}
                              onToggle={(forumId) =>
                                filters.setActiveForumFeedId((current) => (current === forumId ? null : forumId))
                              }
                              actionLabel="Foros"
                              actionIcon="fa-solid fa-comments"
                              onAction={() => {
                                filters.setActiveForumFeedId(null);
                                filters.handleSelectTab("mis-foros");
                              }}
                              emptyLabel="Aún no perteneces a foros."
                              mediaVariant="banner"
                            />

                            {filters.activeForumFeed ? (
                              <ContextNoticeBar
                                text={
                                  <>
                                    Mostrando publicaciones de <strong>{filters.activeForumFeed.title}</strong>.
                                  </>
                                }
                                actionLabel="Quitar filtro"
                                actionAriaLabel="Quitar filtro de publicaciones"
                                onAction={() => filters.setActiveForumFeedId(null)}
                              />
                            ) : null}

                            <FeedItemList
                              type={FEED_ITEM_TYPE.post}
                              items={detailSelection.homeFeedPosts}
                              isLoading={false}
                              error={null}
                              emptyMessage="Aún no hay noticias en tus foros."
                            />
                          </>
                        ) : filters.activeTab === "mis-foros" ? (
                          <ForumList
                            forums={detailSelection.forosHomeForums}
                            showRoleChip
                            getCurrentRoleLabel={filters.getCurrentRoleLabel}
                            handleOpenForumDetail={detailSelection.handleOpenForumDetail}
                            handleOpenProfile={navigation.handleOpenProfile}
                          />
                        ) : (
                          <ForumList
                            forums={detailSelection.suggestedForums}
                            getCurrentRoleLabel={filters.getCurrentRoleLabel}
                            handleOpenForumDetail={detailSelection.handleOpenForumDetail}
                            handleOpenProfile={navigation.handleOpenProfile}
                          />
                        )}
                      </>
                    )}
                  </div>
                </section>
              </div>

              <aside
                ref={refs.asideRef}
                className={`${threeColumnStyles.threeColumnAside} ${styles.rightRail}`.trim()}
                aria-label="foro"
              >
                <div className={threeColumnStyles.threeColumnAsideInner} data-aside-inner>
                  <AsideSearch onSubmit={navigation.handleAsideSearchSubmit} />
                  {detailSelection.activeForumRules.length ? (
                    <section className={styles.forumRulesCard} aria-label="Normas del foro">
                      <div className={styles.forumRulesCardHeader}>
                        <h2 className={styles.forumRulesCardTitle}>Normas</h2>
                      </div>
                      <ol className={styles.forumRulesList}>
                        {detailSelection.activeForumRules.map((rule, index) => (
                          <li key={`${detailSelection.activeForum.id}-aside-rule-${index}`}>{rule}</li>
                        ))}
                      </ol>
                    </section>
                  ) : null}
                  <TrendPanel title="Tendencias" items={topExploreTrends} />
                  <FeaturedSourcesPanel
                    title="Fuentes destacadas"
                    titleId="foros-featured-sources-title"
                    items={featuredSources}
                    headerActionLabel="Ver todas las recomendaciones"
                    onItemClick={(item) => navigation.handleOpenProfile(item)}
                  />
                </div>
              </aside>
            </div>
          </ForumProfileProvider>
        </div>

        <EntityEditorModal
          isOpen={editorState.isForumEditorModalOpen}
          title={editorState.forumEditorMode === "edit" ? "Editar foro" : "Crear foro"}
          titleId="create-forum-title"
          onRequestClose={editorState.handleCloseForumEditorModal}
          primaryAction={{
            label: editorState.forumEditorMode === "edit" ? "Guardar cambios" : "Crear foro",
            onClick: editorState.handleSaveForum,
            disabled: !editorState.createForumDraft.title.trim(),
          }}
          secondaryAction={{
            label: "Cancelar",
            onClick: editorState.handleCloseForumEditorModal,
          }}
          closeConfirmTitle="Descartar cambios"
          closeConfirmDescription="Si cierras ahora, se perderán los cambios del foro. ¿Quieres continuar?"
        >
          <section className={entityEditorPatterns.mediaEditor}>
            <div className={entityEditorPatterns.mediaPreviewStage}>
              <div
                className={entityEditorPatterns.mediaCoverContainer}
                data-has-image={editorState.createForumDraft.bannerPreview ? "true" : "false"}
              >
                <div className={entityEditorPatterns.modalCoverWrapper}>
                  {editorState.createForumDraft.bannerPreview ? (
                    <img
                      src={editorState.createForumDraft.bannerPreview}
                      alt="Previsualización del banner del foro"
                      className={entityEditorPatterns.modalCoverImage}
                      style={buildCropImageStyle(editorState.createForumDraft.bannerCrop)}
                    />
                  ) : null}
                  <button
                    type="button"
                    className={entityEditorPatterns.coverActionButton}
                    onClick={editorState.handleRequestForumBannerFile}
                    aria-label="Cambiar banner del foro"
                  >
                    <span className={entityEditorPatterns.coverCameraBadge} aria-hidden="true">
                      <i className="fa-solid fa-camera"></i>
                    </span>
                  </button>
                </div>
                <input
                  ref={refs.forumBannerFileInputRef}
                  type="file"
                  accept="image/*"
                  className={entityEditorPatterns.hiddenFileInput}
                  onChange={editorState.handleForumBannerFileChange}
                />
              </div>
            </div>
          </section>

          <EntityEditorForm fields={editorState.forumEditorFields} />

          <EditorField>
            <div className={entityEditorPatterns.fieldLabelRow}>
              <span>Normas</span>
              <button
                type="button"
                className={entityEditorPatterns.addItemButton}
                onClick={editorState.handleAddForumRule}
                disabled={(editorState.createForumDraft.rules ?? []).length >= editorState.maxForumRules}
                aria-disabled={
                  (editorState.createForumDraft.rules ?? []).length >= editorState.maxForumRules || undefined
                }
              >
                <i className="fa-solid fa-plus" aria-hidden="true"></i> Añadir
              </button>
            </div>
            <ul className={entityEditorPatterns.editableList}>
              {(editorState.createForumDraft.rules ?? []).length === 0 ? (
                <li className={entityEditorPatterns.editableEmpty}>Añade la primera norma del foro.</li>
              ) : (
                editorState.createForumDraft.rules.map((rule, index) => (
                  <li key={`forum-rule-${index}`} className={entityEditorPatterns.editableItem}>
                    <input
                      type="text"
                      value={rule}
                      onChange={(event) => editorState.handleForumRuleChange(index, event.target.value)}
                      placeholder="Norma del foro"
                      className={entityEditorPatterns.editableInput}
                    />
                    <div className={entityEditorPatterns.editableActions}>
                      <button
                        type="button"
                        className={entityEditorPatterns.removeItemButton}
                        onClick={() => editorState.handleRemoveForumRule(index)}
                        aria-label="Eliminar norma"
                      >
                        <i className="fa-solid fa-trash" aria-hidden="true"></i>
                      </button>
                    </div>
                  </li>
                ))
              )}
            </ul>
          </EditorField>
        </EntityEditorModal>

        {editorState.createForumCropState ? (
          <MediaCropModal
            isOpen={Boolean(editorState.createForumCropState)}
            previewUrl={editorState.createForumCropState.previewUrl}
            name={editorState.createForumCropState.name}
            aspectOptions={editorState.createForumCropState.aspectOptions}
            autoOption={editorState.createForumCropState.autoOption}
            initialCrop={editorState.createForumCropState.initialCrop}
            onConfirm={editorState.handleConfirmForumBannerCrop}
            onClose={editorState.closeCropModal}
          />
        ) : null}
      </div>
    </SidebarActionsProvider>
  );
}
