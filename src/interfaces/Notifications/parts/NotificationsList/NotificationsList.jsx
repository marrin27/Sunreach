import styles from "./NotificationsList.module.css";
import { useI18n } from "@/i18n/I18nContext";
import { formatDisplayHandle } from "@/utils/text";
import EmptyState from "@/components/feedback/EmptyState";

/**
 * Renders one notification row.
 *
 * Forum notifications are displayed as informational rows here because feed
 * detail only supports backend-backed news targets. Other notification types
 * behave as keyboard-accessible buttons into the detail flow.
 *
 * @param {Object} props - Row props.
 * @param {Function} props.t - Translation function.
 * @param {Object} props.notification - Hydrated notification item.
 * @param {boolean} props.isSeen - Whether the row has been seen by scroll tracking.
 * @param {Function} props.onOpenNotification - Opens the target notification detail.
 * @param {Function} props.onOpenProfile - Opens the notification actor profile.
 * @param {Function} props.onNotificationKeyDown - Keyboard activation handler.
 * @returns {import("react").ReactElement} Notification row.
 */
function NotificationItem({
  t,
  notification,
  isSeen,
  onOpenNotification,
  onOpenProfile,
  onNotificationKeyDown,
}) {
  const isForumNotification =
    notification.type === "forums" || notification.type === "forums";
  // Event text is intentionally generic: notifications should describe the
  // event and source, not reinterpret or summarize the referenced content.
  const eventText = t(
    `notifications.events.${notification.type}`,
    {},
    notification.eventText
  );
  return (
    <li>
      <article
        className={`${styles.notificationCard} ${isSeen ? "" : styles.notificationCardUnseen}`.trim()}
        role={isForumNotification ? "group" : "button"}
        tabIndex={isForumNotification ? -1 : 0}
        onClick={() => onOpenNotification(notification)}
        onKeyDown={(event) => onNotificationKeyDown(event, notification)}
        data-notification-id={String(notification.id)}
      >
        <button
          type="button"
          className={styles.notificationAvatarButton}
          onClick={(event) => {
            event.stopPropagation();
            onOpenProfile(notification);
          }}
          aria-label={t("aside.openProfileAria", { name: notification.displayName }, `Open ${notification.displayName} Profile`)}
        >
          {notification.avatarUrl ? (
            <img src={notification.avatarUrl} alt="" className={styles.notificationAvatarImage} />
          ) : (
            <span className={styles.notificationAvatarFallback} aria-hidden="true">
              {notification.initials}
            </span>
          )}
        </button>

        <div className={styles.notificationContent}>
          <div className={styles.notificationHeader}>
            <button
              type="button"
              className={styles.notificationNameButton}
              onClick={(event) => {
                event.stopPropagation();
                onOpenProfile(notification);
              }}
            >
              <span className={styles.notificationName}>{notification.displayName}</span>
              <span className={styles.notificationHandle}>{formatDisplayHandle(notification.handle)}</span>
            </button>
            <span className={styles.notificationTime}>{notification.time}</span>
          </div>

          <p className={styles.notificationSummary}>{eventText}</p>
          <p className={styles.notificationContext}>{notification.previewText}</p>
        </div>
      </article>
    </li>
  );
}

/**
 * Renders the notification list for the active tab.
 *
 * Rows expose `data-notification-id` through `NotificationItem`, which lets
 * `useSeenNotifications` observe visibility without coupling to this component's
 * internal markup.
 *
 * @param {Object} props - List props.
 * @param {string} props.activeTab - Current tab id.
 * @param {Array<Object>} props.notifications - Notifications to display.
 * @param {Set<string>} props.seenNotificationIds - Ids marked as seen.
 * @param {Function} props.onOpenNotification - Row activation handler.
 * @param {Function} props.onOpenProfile - Profile activation handler.
 * @param {Function} props.onNotificationKeyDown - Keyboard activation handler.
 * @returns {import("react").ReactElement} Notification tab panel.
 */
export default function NotificationsList({
  activeTab,
  notifications,
  seenNotificationIds,
  onOpenNotification,
  onOpenProfile,
  onNotificationKeyDown,
  emptyActionLabel,
  onEmptyAction,
}) {
  const { t } = useI18n();
  return (
    <div className={styles.notificationsBody}>
      <section
        id={`notifications-panel-${activeTab}`}
        role="tabpanel"
        tabIndex={0}
        aria-label={t("notifications.listLabel", {}, "Notifications list")}
      >
        {notifications.length > 0 ? (
          <ul className={styles.notificationsList}>
            {notifications.map((notification) => (
              <NotificationItem
                key={notification.id}
                t={t}
                notification={notification}
                isSeen={seenNotificationIds.has(String(notification.id))}
                onOpenNotification={onOpenNotification}
                onOpenProfile={onOpenProfile}
                onNotificationKeyDown={onNotificationKeyDown}
              />
            ))}
          </ul>
        ) : (
          <EmptyState
            icon="fa-solid fa-bell"
            iconLabel={t("notifications.emptyIconAria", {}, "Notifications")}
            title={t("notifications.emptyByCategory", {}, "No notifications in this category yet.")}
            description={t("notifications.emptyDescription", {}, "Turn on notifications for the sources you follow to stay updated.")}
            actionLabel={emptyActionLabel}
            onAction={onEmptyAction}
          />
        )}
      </section>
    </div>
  );
}
