import layoutStyles from "../../shared/styles/AppLayout.module.css";
import threeColumnStyles from "../../shared/styles/ThreeColumnLayout.module.css";
import styles from "./Foros.module.css";
import shared from "../../shared/styles/PageScaffold.module.css";
import { NavigationSidebar } from "../../components/menus/NavigationSidebar";
import AsideSearch from "../../components/aside/AsideSearch";
import { TrendPanel } from "../../components/aside/TrendPanel";
import FeaturedSourcesPanel from "../../components/aside/FeaturedSourcesPanel";
import EntityEditorModal, { EntityEditorForm, EditorField } from "../../components/modals/EntityEditorModal";
import entityEditorPatterns from "../../shared/styles/EntityEditorPatterns.module.css";
import { MediaCropModal } from "../../components/modals/MediaCropModal";
import { ForumProfileProvider } from "../../shared/contexts/ForumProfileContext";
import { SidebarActionsProvider } from "../../shared/contexts/SidebarActionsContext";
import { ForosMainContent } from "./parts/ForosMainContent";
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
                    <ForosMainContent
                      detailSelection={detailSelection}
                      filters={filters}
                      forosMainTabs={forosMainTabs}
                      forosTopicFilters={forosTopicFilters}
                      navigation={navigation}
                      refs={refs}
                    />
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
