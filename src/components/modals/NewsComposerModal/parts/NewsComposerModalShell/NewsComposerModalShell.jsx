import IconButton from "../../../../uiUtils/IconButton";
import shellStyles from "./NewsComposerModalShell.module.css";
import sharedStyles from "../../styles/NewsComposerShared.module.css";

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
          <header className={sharedStyles.modalHeader}>
            <span className={sharedStyles.composerModalTitle}>{title}</span>
            <IconButton
              className={sharedStyles.modalClose}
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
