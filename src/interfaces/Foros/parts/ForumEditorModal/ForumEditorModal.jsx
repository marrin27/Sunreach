import EntityEditorModal from "../../../../components/modals/EntityEditorModal";
import { MediaCropModal } from "../../../../components/modals/MediaCropModal";
import styles from "./ForumEditorModal.module.css";
import ForumEditorBannerField from "./ForumEditorBannerField";
import ForumEditorFormFields from "./ForumEditorFormFields";
import ForumEditorRulesField from "./ForumEditorRulesField";

export default function ForumEditorModal({ editorState, refs }) {
  return (
    <>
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
        <div className={styles.modalBody}>
          <ForumEditorBannerField
            draft={editorState.createForumDraft}
            onRequestFile={editorState.handleRequestForumBannerFile}
            onFileChange={editorState.handleForumBannerFileChange}
            fileInputRef={refs.forumBannerFileInputRef}
          />

          <ForumEditorFormFields fields={editorState.forumEditorFields} />

          <ForumEditorRulesField
            rules={editorState.createForumDraft.rules}
            maxRules={editorState.maxForumRules}
            onAddRule={editorState.handleAddForumRule}
            onRuleChange={editorState.handleForumRuleChange}
            onRemoveRule={editorState.handleRemoveForumRule}
          />
        </div>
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
    </>
  );
}
