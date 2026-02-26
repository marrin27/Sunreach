import styles from "./NewsComposerMediaGrid.module.css";

export default function NewsComposerMediaGrid({
  items,
  onCrop,
  onRemove,
  canEdit = false,
}) {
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
              aria-label="Seleccionar recorte"
              title="Seleccionar recorte"
            >
              <i className="fa-solid fa-crop" aria-hidden="true"></i>
            </button>
          ) : null}
          {canEdit ? (
            <button
              type="button"
              className={styles.composerRemoveAttachment}
              onClick={() => onRemove?.(item.id)}
              aria-label="Quitar archivo"
            >
              <i className="fa-solid fa-xmark" aria-hidden="true"></i>
            </button>
          ) : null}
        </div>
      ))}
    </div>
  );
}
