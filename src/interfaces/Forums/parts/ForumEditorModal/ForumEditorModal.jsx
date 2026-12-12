import { useMemo } from "react";

import EntityEditorModal, { EntityEditorForm } from "@/components/modals/EntityEditorModal";
import PendingFeatureNotice from "@/components/feedback/PendingFeatureNotice";
import { canWriteForums } from "@/features/forums/repositories";
import { MediaCropModal } from "@/components/modals/MediaCropModal";
import { useI18n } from "@/i18n/I18nContext";
import styles from "./ForumEditorModal.module.css";
import ForumEditorBannerField from "./parts/ForumEditorBannerField/ForumEditorBannerField";
import { ForumEditorModalProvider } from "./context/ForumEditorModalContext";
import ForumEditorRulesField from "./parts/ForumEditorRulesField/ForumEditorRulesField";

/**
 * Modal for creating and editing forum metadata.
 *
 * The controller provides draft state and crop handlers; this component groups
 * them into local context slices consumed by banner and rules parts, keeping the
 * editor shell free of prop chains.
 *
 * @param {Object} props - Editor props.
 * @param {Object} props.editorState - Forum editor state and handlers.
 * @param {Object} props.refs - Refs owned by the Forums controller.
 * @returns {import("react").ReactElement} Forum editor modal tree.
 */
export default function ForumEditorModal({ editorState, refs }) {
  const { t } = useI18n();
  const bannerState = useMemo(
    () => ({
      draft: editorState.createForumDraft,
      onRequestFile: editorState.handleRequestForumBannerFile,
      onFileChange: editorState.handleForumBannerFileChange,
      fileInputRef: refs.forumBannerFileInputRef,
    }),
    [editorState.createForumDraft, editorState.handleRequestForumBannerFile, editorState.handleForumBannerFileChange, refs.forumBannerFileInputRef]
  );

  const rulesState = useMemo(
    () => ({
      rules: editorState.createForumDraft.rules,
      maxRules: editorState.maxForumRules,
      onAddRule: editorState.handleAddForumRule,
      onRuleChange: editorState.handleForumRuleChange,
      onRemoveRule: editorState.handleRemoveForumRule,
    }),
    [editorState.createForumDraft, editorState.maxForumRules, editorState.handleAddForumRule, editorState.handleForumRuleChange, editorState.handleRemoveForumRule]
  );

  const formState = useMemo(
    () => ({
      fields: editorState.forumEditorFields,
      mode: editorState.forumEditorMode,
      isOpen: editorState.isForumEditorModalOpen,
      onSave: editorState.handleSaveForum,
      onClose: editorState.handleCloseForumEditorModal,
      canSave: Boolean(editorState.createForumDraft.title.trim()),
    }),
    [editorState.forumEditorFields, editorState.forumEditorMode, editorState.isForumEditorModalOpen, editorState.handleSaveForum, editorState.handleCloseForumEditorModal, editorState.createForumDraft]
  );

  const editorContextValue = useMemo(
    () => ({ bannerState, rulesState, formState }),
    [bannerState, rulesState, formState]
  );

  return (
    <>
      <ForumEditorModalProvider value={editorContextValue}>
        <EntityEditorModal
          isOpen={formState.isOpen}
          title={formState.mode === "edit" ? t("forums.editForum", {}, "Edit forum") : t("forums.createForum", {}, "Create forum")}
          titleId="create-forum-title"
          onRequestClose={formState.onClose}
          isSaving={editorState.isSavingForum}
          primaryAction={{
            label: formState.mode === "edit" ? t("lists.saveChanges", {}, "Save changes") : t("forums.createForum", {}, "Create forum"),
            onClick: formState.onSave,
            disabled: !formState.canSave,
          }}
          secondaryAction={{
            label: t("buttons.cancel", {}, "Cancel"),
            onClick: formState.onClose,
          }}
          closeConfirmTitle={t("modals.discardChanges", {}, "Discard changes")}
          closeConfirmDescription={t("forums.closeEditorConfirm", {}, "If you close now, forum changes will be lost. Do you want to continue?")}
        >
          <div className={styles.modalBody}>
            {canWriteForums() ? null : (
              <PendingFeatureNotice
                message={t(
                  "forums.editorPendingNotice",
                  {},
                  "Forums cannot be created or edited yet: the backend endpoint is still under development."
                )}
              />
            )}
            <ForumEditorBannerField />

            <EntityEditorForm fields={formState.fields} />

            <ForumEditorRulesField />
          </div>
        </EntityEditorModal>
      </ForumEditorModalProvider>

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
