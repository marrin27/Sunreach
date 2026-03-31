import IconButton from "../../../../uiUtils/IconButton";
import shellStyles from "./NewsComposerModalShell.module.css";
import sharedStyles from "../../styles/NewsComposerShared.module.css";
import { useI18n } from "../../../../../shared/contexts/I18nContext";

export default function NewsComposerModalShell({ ariaLabel, title, onClose, children }) {
  const { t } = useI18n();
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
              label={t("buttons.close", {}, "Cerrar")}
              onClick={onClose}
            />
          </header>
          {children}
        </div>
      </div>
    </div>
  );
}
