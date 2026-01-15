import IconButton from "../IconButton";
import {
  NEWS_COMPOSER_MODAL_ARIA_LABEL,
  NEWS_COMPOSER_MODAL_TITLE,
} from "./NewsComposerModal.data";
import styles from "./NewsComposerModal.module.css";

export default function NewsComposerModal({
  isOpen,
  title = NEWS_COMPOSER_MODAL_TITLE,
  ariaLabel = NEWS_COMPOSER_MODAL_ARIA_LABEL,
  onClose,
  children,
}) {
  if (!isOpen) {
    return null;
  }

  return (
    <div
      className={styles.modalOverlay}
      role="presentation"
      onClick={onClose}
    >
      <div
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
        onClick={(event) => {
          event.stopPropagation();
        }}
      >
        <header className={styles.modalHeader}>
          <span className={styles.modalTitle}>{title}</span>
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
  );
}
