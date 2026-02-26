import IconButton from "../../IconButton";
import styles from "../NewsComposerModal.module.css";

export default function NewsComposerModalShell({ ariaLabel, title, onClose, children }) {
  return (
    <div className={styles.modalOverlay} role="presentation" onClick={onClose}>
      <div
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
        onClick={(event) => {
          event.stopPropagation();
        }}
      >
        <div className={styles.modalSurface}>
          <header className={styles.modalHeader}>
            <span className={styles.composerModalTitle}>{title}</span>
            <IconButton
              className={styles.modalClose}
              icon="fa-solid fa-xmark"
              label="Cerrar"
              onClick={onClose}
            />
          </header>
          {children}
        </div>
      </div>
    </div>
  );
}
