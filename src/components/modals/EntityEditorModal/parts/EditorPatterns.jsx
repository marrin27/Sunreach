import styles from "../styles/EntityEditorPatterns.module.css";

export function EditorFieldHeader({ label, children, className = "" }) {
  return (
    <div className={`${styles.fieldLabelRow} ${className}`.trim()}>
      <span>{label}</span>
      {children}
    </div>
  );
}

export function EditorAddButton({ children, onClick, disabled = false }) {
  return (
    <button
      type="button"
      className={styles.addItemButton}
      onClick={onClick}
      disabled={disabled}
      aria-disabled={disabled || undefined}
    >
      <i className="fa-solid fa-plus" aria-hidden="true"></i> {children}
    </button>
  );
}

export function EditorEditableList({ children }) {
  return <ul className={styles.editableList}>{children}</ul>;
}

export function EditorEditableItem({ children }) {
  return <li className={styles.editableItem}>{children}</li>;
}

export function EditorEditableInput(props) {
  return <input {...props} className={`${styles.editableInput} ${props.className ?? ""}`.trim()} />;
}

export function EditorEditableActions({ children }) {
  return <div className={styles.editableActions}>{children}</div>;
}

export function EditorRemoveButton({ label, onClick }) {
  return (
    <button type="button" className={styles.removeItemButton} onClick={onClick} aria-label={label}>
      <i className="fa-solid fa-trash" aria-hidden="true"></i>
    </button>
  );
}

export function EditorEmptyMessage({ children, as: Component = "li" }) {
  return <Component className={styles.editableEmpty}>{children}</Component>;
}

export function EditorMediaSection({ children, fullBleed = false, className = "", ariaLabel }) {
  const classNames = [
    styles.mediaEditor,
    fullBleed ? styles.mediaEditorFullBleed : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <section className={classNames} aria-label={ariaLabel}>
      {children}
    </section>
  );
}

export function EditorMediaStage({ children }) {
  return <div className={styles.mediaPreviewStage}>{children}</div>;
}

export function EditorCoverUpload({
  previewUrl,
  previewAlt,
  imageStyle,
  onRequestFile,
  fileInputRef,
  onFileChange,
  actionLabel,
}) {
  return (
    <div className={styles.mediaCoverContainer} data-has-image={previewUrl ? "true" : "false"}>
      <div className={styles.modalCoverWrapper}>
        {previewUrl ? (
          <img
            src={previewUrl}
            alt={previewAlt}
            className={styles.modalCoverImage}
            style={imageStyle}
          />
        ) : null}
        <button
          type="button"
          className={styles.coverActionButton}
          onClick={onRequestFile}
          aria-label={actionLabel}
        >
          <span className={styles.coverCameraBadge} aria-hidden="true">
            <i className="fa-solid fa-camera"></i>
          </span>
        </button>
      </div>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className={styles.hiddenFileInput}
        onChange={onFileChange}
      />
    </div>
  );
}

export function EditorAvatarUploadButton({ onRequestFile, fileInputRef, onFileChange, actionLabel }) {
  return (
    <>
      <button
        type="button"
        className={styles.avatarActionButton}
        onClick={onRequestFile}
        aria-label={actionLabel}
      >
        <span className={styles.avatarCameraBadge} aria-hidden="true">
          <i className="fa-solid fa-camera"></i>
        </span>
      </button>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className={styles.hiddenFileInput}
        onChange={onFileChange}
      />
    </>
  );
}
