import entityEditorPatterns from "../../../../../../styles/EntityEditorPatterns.module.css";
import { useI18n } from "../../../../../../contexts/I18nContext";
import { useForumEditorBannerState } from "../../context/ForumEditorModalContext";
import styles from "./ForumEditorBannerField.module.css";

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

export default function ForumEditorBannerField() {
  const { t } = useI18n();
  const { draft, onRequestFile, onFileChange, fileInputRef } = useForumEditorBannerState();

  return (
    <section className={`${entityEditorPatterns.mediaEditor} ${styles.bannerField}`.trim()}>
      <div className={entityEditorPatterns.mediaPreviewStage}>
        <div className={entityEditorPatterns.mediaCoverContainer} data-has-image={draft.bannerPreview ? "true" : "false"}>
          <div className={entityEditorPatterns.modalCoverWrapper}>
            {draft.bannerPreview ? (
              <img
                src={draft.bannerPreview}
                alt={t("forum.bannerPreviewAlt", {}, "Previsualización del banner del foro")}
                className={entityEditorPatterns.modalCoverImage}
                style={buildCropImageStyle(draft.bannerCrop)}
              />
            ) : null}
            <button
              type="button"
              className={entityEditorPatterns.coverActionButton}
              onClick={onRequestFile}
              aria-label={t("forum.changeBanner", {}, "Cambiar banner del foro")}
            >
              <span className={entityEditorPatterns.coverCameraBadge} aria-hidden="true">
                <i className="fa-solid fa-camera"></i>
              </span>
            </button>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className={entityEditorPatterns.hiddenFileInput}
            onChange={onFileChange}
          />
        </div>
      </div>
    </section>
  );
}
