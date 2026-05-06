import styles from "./NewsComposerMediaGrid.module.css";
import { useI18n } from "../../../../../contexts/I18nContext";

/**
 * Displays composer media previews with optional edit controls.
 *
 * The same grid is used by active editors and inactive page previews. Edit
 * controls are only rendered for active entries so inactive pages remain
 * lightweight previews.
 *
 * @param {object} props
 * @param {Array<object>} props.items Composer media items to render.
 * @param {Function} [props.onCrop] Crop request callback for image items.
 * @param {Function} [props.onRemove] Remove callback for media ids.
 * @param {boolean} [props.canEdit=false] Whether crop/remove controls are
 * enabled.
 * @returns {import("react").ReactElement|null} Media grid or null when empty.
 */
export default function NewsComposerMediaGrid({
  items,
  onCrop,
  onRemove,
  canEdit = false,
}) {
  const { t } = useI18n();
  if (!items.length) {
    return null;
  }

  return (
    <div className={styles.composerMediaGrid} data-count={items.length}>
      {items.map((item) => (
        <div
          key={item.id}
          className={styles.composerMediaItem}
          style={item.aspectRatio ? { "--media-aspect-ratio": item.aspectRatio } : undefined}
        >
          {item.type === "video" ? (
            <video
              src={item.previewUrl}
              className={styles.composerMedia}
              style={item.objectFit ? { objectFit: item.objectFit } : undefined}
              muted
              loop
              playsInline
            ></video>
          ) : (
            <img
              src={item.previewUrl}
              alt={item.name}
              className={styles.composerMedia}
              style={item.objectFit ? { objectFit: item.objectFit } : undefined}
              loading="lazy"
            />
          )}
          {canEdit && item.type === "image" ? (
            <button
              type="button"
              className={styles.composerCropAttachment}
              onClick={() => onCrop?.(item)}
              aria-label={t("composer.selectCropLabel", {}, "Seleccionar recorte")}
              title={t("composer.selectCropLabel", {}, "Seleccionar recorte")}
            >
              <i className="fa-solid fa-crop" aria-hidden="true"></i>
            </button>
          ) : null}
          {canEdit ? (
            <button
              type="button"
              className={styles.composerRemoveAttachment}
              onClick={() => onRemove?.(item.id)}
              aria-label={t("composer.removeFileLabel", {}, "Quitar archivo")}
            >
              <i className="fa-solid fa-xmark" aria-hidden="true"></i>
            </button>
          ) : null}
        </div>
      ))}
    </div>
  );
}
