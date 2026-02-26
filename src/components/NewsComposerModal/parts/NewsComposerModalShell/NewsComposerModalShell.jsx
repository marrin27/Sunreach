import IconButton from "../../../IconButton";
import shellStyles from "./NewsComposerModalShell.module.css";
import headerStyles from "../NewsComposerHeaderBar/NewsComposerHeaderBar.module.css";

export default function NewsComposerModalShell({ ariaLabel, title, onClose, children }) {
  return (
    <div className={shellStyles.modalOverlay} role="presentation" onClick={onClose}>
      <div
        className={shellStyles.modal}
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
        onClick={(event) => {
          event.stopPropagation();
        }}
      >
        <div className={shellStyles.modalSurface}>
          <header className={headerStyles.modalHeader}>
            <span className={headerStyles.composerModalTitle}>{title}</span>
            <IconButton
              className={headerStyles.modalClose}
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
