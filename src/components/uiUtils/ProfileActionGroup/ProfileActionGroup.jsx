import styles from "./ProfileActionGroup.module.css";
import { SecondaryOptionsMenu } from "../../menus/SecondaryOptionsMenu";
import { useI18n } from "../../../contexts/I18nContext";

/**
 * ProfileActionGroup component.
 *
 * Renders a group of actions for a profile: notifications toggle, primary action, and menu.
 *
 * @param {Object} props - Component props.
 * @param {boolean} [props.notificationsEnabled=false] - Whether notifications are enabled.
 * @param {Function} props.onToggleNotifications - Callback to toggle notifications.
 * @param {string} props.notificationsAriaLabel - Aria label for notifications toggle.
 * @param {Array} [props.menuItems=[]] - Items for the secondary menu.
 * @param {string} props.menuAriaLabel - Aria label for the menu.
 * @param {string} props.primaryLabel - Label for primary action.
 * @param {Function} props.onPrimaryAction - Callback for primary action.
 * @param {string} props.primaryAriaLabel - Aria label for primary action.
 * @param {boolean} [props.primaryActive=false] - Whether primary action is active.
 * @returns {import("react").ReactElement} The action group.
 */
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
