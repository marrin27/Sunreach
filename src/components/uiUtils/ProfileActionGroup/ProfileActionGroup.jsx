import styles from "./ProfileActionGroup.module.css";
import { SecondaryOptionsMenu } from "../../menus/SecondaryOptionsMenu";
import { useI18n } from "../../../shared/contexts/I18nContext";

export default function ProfileActionGroup({
  notificationsEnabled = false,
  onToggleNotifications,
  notificationsAriaLabel,
  menuItems = [],
  menuAriaLabel,
  primaryLabel,
  onPrimaryAction,
  primaryAriaLabel,
  primaryActive = false,
}) {
  const { t } = useI18n();
  return (
    <div className={styles.actions}>
      <SecondaryOptionsMenu
        className={styles.menuWrapper}
        buttonClassName={styles.iconButton}
        buttonAriaLabel={menuAriaLabel}
        items={menuItems}
      />

      <button
        type="button"
        className={styles.iconButton}
        aria-label={notificationsAriaLabel}
        title={t("profile.notifyNewPosts", {}, "Notificar nuevas publicaciones")}
        onClick={onToggleNotifications}
        data-active={notificationsEnabled ? "true" : "false"}
      >
        <i
          className={`fa-solid ${notificationsEnabled ? "fa-bell" : "fa-bell-slash"}`}
          aria-hidden="true"
        ></i>
      </button>

      <button
        type="button"
        className={styles.primaryButton}
        onClick={onPrimaryAction}
        data-active={primaryActive ? "true" : "false"}
        aria-label={primaryAriaLabel}
      >
        <span>{primaryLabel}</span>
      </button>
    </div>
  );
}
