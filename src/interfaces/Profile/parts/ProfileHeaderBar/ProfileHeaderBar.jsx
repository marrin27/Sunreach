import IconButton from "../../../../components/uiUtils/IconButton";
import styles from "./ProfileHeaderBar.module.css";
import { useI18n } from "@/i18n/I18nContext";
import { formatDisplayHandle } from "../../../../utils/text";

/**
 * Sticky top bar shared by the loaded profile header and the "unavailable"
 * state, so back navigation and layout stay identical whether or not profile
 * data has finished loading.
 *
 * This part is intentionally independent of both `ProfileHeader` and
 * `ProfileUnavailableState`: it belongs to neither, since both consume it.
 *
 * @param {Object} props
 * @param {string} props.title - Bar title (display name, or a generic fallback while unresolved).
 * @param {string|null} [props.handle] - Bar subtitle (handle); omitted when unknown.
 * @param {boolean} props.showBackButton - Whether to render the back button.
 * @param {Function} props.onBack - Back button callback.
 * @param {Function} [props.onHeaderSearch] - Search button callback; the button is hidden when omitted.
 * @returns {import("react").ReactElement}
 */
export default function ProfileHeaderBar({ title, handle, showBackButton, onBack, onHeaderSearch }) {
  const { t } = useI18n();

  return (
    <div className={styles.profileHeaderBar}>
      {showBackButton ? (
        <IconButton
          className={styles.backButton}
          icon="fa-solid fa-arrow-left"
          label={t("profile.back", {}, "Volver a la vista anterior")}
          onClick={onBack}
        />
      ) : null}
      <div className={styles.headerMeta}>
        <span className={styles.headerTitle}>{title}</span>
        {handle ? <span className={styles.headerHandle}>{formatDisplayHandle(handle)}</span> : null}
      </div>

      {onHeaderSearch ? (
        <IconButton
          className={styles.headerSearchButton}
          icon="fa-solid fa-magnifying-glass"
          label={t("profile.searchInProfile", {}, "Buscar en el perfil")}
          onClick={onHeaderSearch}
        />
      ) : null}
    </div>
  );
}