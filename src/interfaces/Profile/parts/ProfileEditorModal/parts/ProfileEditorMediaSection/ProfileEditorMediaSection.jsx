import {
  EditorAvatarUploadButton,
  EditorCoverUpload,
  EditorMediaSection,
  EditorMediaStage,
} from "../../../../../../components/modals/EntityEditorModal";
import styles from "./ProfileEditorMediaSection.module.css";
import { buildCropImageStyle } from "../../hooks/useProfileEditorForm";

/**
 * Renders avatar and cover image controls for the profile editor.
 *
 * File input refs and change handlers are supplied by the editor form hook so
 * this part can stay presentational while still opening native file pickers.
 *
 * @param {Object} props - Media section props.
 * @param {Object} props.editableProfile - Editable profile draft.
 * @param {Object} props.media - Media refs, previews, and handlers.
 * @param {Object} props.profile - Canonical profile entity.
 * @param {Function} props.t - Translation function.
 * @returns {import("react").ReactElement} Profile media editor section.
 */
export default function ProfileEditorMediaSection({
  editableProfile,
  media,
  profile,
  t,
}) {
  return (
    <EditorMediaSection
      fullBleed
      ariaLabel={t("profile.customizeMediaAria", {}, "Personaliza las imÃ¡genes principales de tu perfil")}
    >
      <EditorMediaStage>
        <EditorCoverUpload
          previewUrl={media.currentCoverPreview}
          previewAlt={t("profile.bannerPreviewAlt", {}, "PrevisualizaciÃ³n del banner")}
          imageStyle={buildCropImageStyle(editableProfile.coverCrop)}
          onRequestFile={() => media.coverFileInputRef.current?.click()}
          fileInputRef={media.coverFileInputRef}
          onFileChange={media.handleCoverFileChange}
          actionLabel={t("profile.changeBanner", {}, "Cambiar banner")}
        />

        <div
          className={styles.avatarEditorWrapper}
          data-has-image={media.currentAvatarPreview ? "true" : "false"}
        >
          <div
            className={styles.avatarPreviewFrame}
            style={{ "--profile-editor-avatar-accent": profile?.avatarColor ?? undefined }}
          >
            {media.currentAvatarPreview ? (
              <img
                src={media.currentAvatarPreview}
                alt={t("profile.avatarPreviewAlt", {}, "PrevisualizaciÃ³n del avatar")}
                className={styles.avatarImage}
                style={buildCropImageStyle(editableProfile.avatarCrop)}
              />
            ) : (
              <div className={styles.avatarFallback} aria-hidden="true">
                <i className={`fa-solid fa-camera ${styles.avatarFallbackIcon}`.trim()}></i>
              </div>
            )}
          </div>
          <EditorAvatarUploadButton
            onRequestFile={() => media.avatarFileInputRef.current?.click()}
            fileInputRef={media.avatarFileInputRef}
            onFileChange={media.handleAvatarFileChange}
            actionLabel={t("profile.changeAvatar", {}, "Cambiar avatar")}
          />
        </div>
      </EditorMediaStage>
    </EditorMediaSection>
  );
}
