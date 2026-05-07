import entityEditorPatterns from "../../../../../../styles/EntityEditorPatterns.module.css";
import partStyles from "../../ProfileEditorModal.module.css";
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
    <section
      className={`${entityEditorPatterns.mediaEditor} ${entityEditorPatterns.mediaEditorFullBleed}`.trim()}
      aria-label={t("profile.customizeMediaAria", {}, "Personaliza las imágenes principales de tu perfil")}
    >
      <div className={entityEditorPatterns.mediaPreviewStage}>
        <div
          className={entityEditorPatterns.mediaCoverContainer}
          data-has-image={media.currentCoverPreview ? "true" : "false"}
        >
          <div className={entityEditorPatterns.modalCoverWrapper}>
            {media.currentCoverPreview ? (
              <img
                src={media.currentCoverPreview}
                alt={t("profile.bannerPreviewAlt", {}, "Previsualización del banner")}
                className={entityEditorPatterns.modalCoverImage}
                style={buildCropImageStyle(editableProfile.coverCrop)}
              />
            ) : null}
            <button
              type="button"
              className={entityEditorPatterns.coverActionButton}
              onClick={() => media.coverFileInputRef.current?.click()}
              aria-label={t("profile.changeBanner", {}, "Cambiar banner")}
            >
              <span className={entityEditorPatterns.coverCameraBadge} aria-hidden="true">
                <i className="fa-solid fa-camera"></i>
              </span>
            </button>
          </div>
          <input
            ref={media.coverFileInputRef}
            type="file"
            accept="image/*"
            className={entityEditorPatterns.hiddenFileInput}
            onChange={media.handleCoverFileChange}
          />
        </div>

        <div
          className={partStyles.avatarEditorWrapper}
          data-has-image={media.currentAvatarPreview ? "true" : "false"}
        >
          <div
            className={partStyles.avatarPreviewFrame}
            style={{ "--profile-editor-avatar-accent": profile?.avatarColor ?? undefined }}
          >
            {media.currentAvatarPreview ? (
              <img
                src={media.currentAvatarPreview}
                alt={t("profile.avatarPreviewAlt", {}, "Previsualización del avatar")}
                className={partStyles.avatarImage}
                style={buildCropImageStyle(editableProfile.avatarCrop)}
              />
            ) : (
              <div className={partStyles.avatarFallback} aria-hidden="true">
                <i className={`fa-solid fa-camera ${partStyles.avatarFallbackIcon}`.trim()}></i>
              </div>
            )}
          </div>
          <button
            type="button"
            className={entityEditorPatterns.avatarActionButton}
            onClick={() => media.avatarFileInputRef.current?.click()}
            aria-label={t("profile.changeAvatar", {}, "Cambiar avatar")}
          >
            <span className={entityEditorPatterns.avatarCameraBadge} aria-hidden="true">
              <i className="fa-solid fa-camera"></i>
            </span>
          </button>
          <input
            ref={media.avatarFileInputRef}
            type="file"
            accept="image/*"
            className={entityEditorPatterns.hiddenFileInput}
            onChange={media.handleAvatarFileChange}
          />
        </div>
      </div>
    </section>
  );
}

