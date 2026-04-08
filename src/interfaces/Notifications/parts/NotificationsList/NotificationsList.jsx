import styles from "./NotificationsList.module.css";
import { useI18n } from "../../../../shared/contexts/I18nContext";

function NotificationItem({
  t,
  notification,
  isSeen,
  onOpenNotification,
  onOpenProfile,
  onNotificationKeyDown,
}) {
  const isForumNotification =
    notification.type === "forums" || notification.type === "foros";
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
          onClick={(event) => onOpenProfile(event, notification)}
          aria-label={t("aside.openProfileAria", { name: notification.displayName }, `Abrir perfil de ${notification.displayName}`)}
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
              onClick={(event) => onOpenProfile(event, notification)}
            >
              <span className={styles.notificationName}>{notification.displayName}</span>
              <span className={styles.notificationHandle}>{notification.handle}</span>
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

export default function NotificationsList({
  activeTab,
  notifications,
  seenNotificationIds,
  onOpenNotification,
  onOpenProfile,
  onNotificationKeyDown,
}) {
  const { t } = useI18n();
  return (
    <div className={styles.notificationsBody}>
      <section
        id={`notifications-panel-${activeTab}`}
        role="tabpanel"
        tabIndex={0}
        aria-label={t("notifications.listLabel", {}, "Listado de notificaciones")}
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
          <p className={styles.emptyState}>
            {t("notifications.emptyByCategory", {}, "No hay notificaciones en esta categoría por ahora.")}
          </p>
        )}
      </section>
    </div>
  );
}
