import styles from "./EditorPatterns.module.css";

/**
 * Exported frontend helper for EditorFieldHeader.
 * @returns {*} Module-specific result.
 */
export function EditorFieldHeader({ label, children, className = "" }) {
  return (
    <div className={`${styles.fieldLabelRow} ${className}`.trim()}>
      <span>{label}</span>
      {children}
    </div>
  );
}

/**
 * Exported frontend helper for EditorAddButton.
 * @returns {*} Module-specific result.
 */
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

/**
 * Exported frontend helper for EditorEditableList.
 * @returns {*} Module-specific result.
 */
export function EditorEditableList({ children }) {
  return <ul className={styles.editableList}>{children}</ul>;
}

/**
 * Exported frontend helper for EditorEditableItem.
 * @returns {*} Module-specific result.
 */
export function EditorEditableItem({ children }) {
  return <li className={styles.editableItem}>{children}</li>;
}

/**
 * Exported frontend helper for EditorEditableInput.
 * @returns {*} Module-specific result.
 */
export function EditorEditableInput(props) {
  return <input {...props} className={`${styles.editableInput} ${props.className ?? ""}`.trim()} />;
}

/**
 * Exported frontend helper for EditorEditableActions.
 * @returns {*} Module-specific result.
 */
export function EditorEditableActions({ children }) {
  return <div className={styles.editableActions}>{children}</div>;
}

/**
 * Exported frontend helper for EditorRemoveButton.
 * @returns {*} Module-specific result.
 */
export function EditorRemoveButton({ label, onClick }) {
  return (
    <button type="button" className={styles.removeItemButton} onClick={onClick} aria-label={label}>
      <i className="fa-solid fa-trash" aria-hidden="true"></i>
    </button>
  );
}

/**
 * Exported frontend helper for EditorEmptyMessage.
 * @returns {*} Module-specific result.
 */
export function EditorEmptyMessage({ children, as: Component = "li" }) {
  return <Component className={styles.editableEmpty}>{children}</Component>;
}

/**
 * Exported frontend helper for EditorMediaSection.
 * @returns {*} Module-specific result.
 */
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

/**
 * Exported frontend helper for EditorMediaStage.
 * @returns {*} Module-specific result.
 */
export function EditorMediaStage({ children }) {
  return <div className={styles.mediaPreviewStage}>{children}</div>;
}

/**
 * Exported frontend helper for EditorCoverUpload.
 * @returns {*} Module-specific result.
 */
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

/**
 * Exported frontend helper for EditorAvatarUploadButton.
 * @returns {*} Module-specific result.
 */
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
