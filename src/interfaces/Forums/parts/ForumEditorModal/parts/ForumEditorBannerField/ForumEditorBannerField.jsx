import {
  EditorCoverUpload,
  EditorMediaSection,
  EditorMediaStage,
} from "../../../../../../components/modals/EntityEditorModal";
import { useI18n } from "@/i18n/I18nContext";
import { useForumEditorBannerState } from "../../context/ForumEditorModalContext";
import styles from "./ForumEditorBannerField.module.css";

/**
 * Converts normalized crop geometry into banner preview CSS.
 *
 * @param {Object} crop - Crop payload.
 * @returns {Object|undefined} CSS style for the preview image.
 */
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

/**
 * Renders forum banner upload and preview controls.
 *
 * State comes from `ForumEditorModalContext` to keep the editor shell from
 * passing banner-specific props through unrelated form sections.
 *
 * @returns {import("react").ReactElement} Forum banner editor field.
 */
export default function ForumEditorBannerField() {
  const { t } = useI18n();
  const { draft, onRequestFile, onFileChange, fileInputRef } = useForumEditorBannerState();

  return (
    <EditorMediaSection className={styles.bannerField}>
      <EditorMediaStage>
        <EditorCoverUpload
          previewUrl={draft.bannerPreview}
          previewAlt={t("forum.bannerPreviewAlt", {}, "PrevisualizaciÃ³n del banner del forum")}
          imageStyle={buildCropImageStyle(draft.bannerCrop)}
          onRequestFile={onRequestFile}
          fileInputRef={fileInputRef}
          onFileChange={onFileChange}
          actionLabel={t("forum.changeBanner", {}, "Cambiar banner del forum")}
        />
      </EditorMediaStage>
    </EditorMediaSection>
  );
}
