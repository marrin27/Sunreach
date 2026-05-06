import IconButton from "../../../../uiUtils/IconButton";
import shellStyles from "./NewsComposerModalShell.module.css";
import sharedStyles from "../../styles/NewsComposerShared.module.css";
import { useI18n } from "../../../../../contexts/I18nContext";

/**
 * Provides the accessible dialog shell for the composer modal.
 *
 * Overlay clicks close the modal, while clicks inside the dialog surface are
 * stopped so nested controls can be used without dismissing the composer.
 *
 * @param {object} props
 * @param {string} props.ariaLabel Accessible dialog label.
 * @param {string} props.title Visible modal title.
 * @param {Function} props.onClose Close callback.
 * @param {import("react").ReactNode} props.children Composer form contents.
 * @returns {import("react").ReactElement} Modal shell.
 */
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
