import EntityEditorModal, {
  EntityEditorForm,
} from "../../../../components/modals/EntityEditorModal";
import { MediaCropModal } from "../../../../components/modals/MediaCropModal";
import { useI18n } from "@/i18n/I18nContext";
import ProfileEditorCollections from "./parts/ProfileEditorCollections/ProfileEditorCollections";
import ProfileEditorMediaSection from "./parts/ProfileEditorMediaSection/ProfileEditorMediaSection";
import useProfileEditorForm from "./hooks/useProfileEditorForm";

/**
 * Modal for editing profile identity, media, highlights, and tags.
 *
 * The form hook owns all draft state while this component composes the shared
 * entity editor shell and media crop modal.
 *
 * @param {Object} props - Modal props.
 * @param {boolean} props.isOpen - Whether the editor is open.
 * @param {Function} props.onRequestClose - Close callback.
 * @param {Object} props.profile - Profile being edited.
 * @param {Function} props.onSave - Save callback.
 * @returns {import("react").ReactElement} Profile editor modal tree.
 */
export default function ProfileEditorModal({ isOpen, onRequestClose, profile, onSave }) {
  const { t } = useI18n();
  const {
    editableProfile,
    media,
    collections,
    crop,
    profileFields,
    isSaving,
    handleClose,
    handleSave,
  } = useProfileEditorForm({ isOpen, onRequestClose, onSave, profile, t });

  return (
    <>
      {isOpen ? (
        <EntityEditorModal
          isOpen={isOpen}
          title={t("profile.editProfile", {}, "Editar perfil")}
          titleId="edit-profile-title"
          onRequestClose={handleClose}
          isSaving={isSaving}
          primaryAction={{
            label: t("lists.saveChanges", {}, "Guardar cambios"),
            onClick: handleSave,
          }}
          secondaryAction={{
            label: t("buttons.cancel", {}, "Cancelar"),
            onClick: handleClose,
          }}
          closeConfirmTitle={t("modals.discardChanges", {}, "Descartar cambios")}
          closeConfirmDescription={t(
            "profile.closeEditorConfirm",
            {},
            "Si cierras ahora, se perderán los cambios del perfil. ¿Quieres continuar?"
          )}
        >
          <ProfileEditorMediaSection
            editableProfile={editableProfile}
            media={media}
            profile={profile}
            t={t}
          />
          <EntityEditorForm fields={profileFields} />
          <ProfileEditorCollections
            collections={collections}
            editableProfile={editableProfile}
            t={t}
          />
        </EntityEditorModal>
      ) : null}
      {crop.profileCropModal ? (
        <MediaCropModal
          isOpen={Boolean(crop.profileCropModal)}
          previewUrl={crop.profileCropModal.previewUrl}
          name={crop.profileCropModal.name}
          aspectOptions={crop.profileCropModal.aspectOptions}
          autoOption={crop.profileCropModal.autoOption}
          initialCrop={crop.profileCropModal.initialCrop}
          selectionShape={crop.profileCropModal.selectionShape}
          onConfirm={crop.handleConfirmProfileCrop}
          onClose={crop.closeProfileCropModalState}
        />
      ) : null}
    </>
  );
}
