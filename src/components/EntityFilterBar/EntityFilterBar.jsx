import avatarIndicatorStyles from "../../shared/styles/AvatarPresenceIndicator.module.css";
import styles from "./EntityFilterBar.module.css";

export default function EntityFilterBar({
  items = [],
  activeId = null,
  onToggle,
  actionLabel,
  actionIcon = "fa-solid fa-plus",
  onAction,
  emptyLabel = "",
}) {
  if (!items.length) {
    return (
      <div className={styles.bar}>
        <div className={styles.scroll}>
          <span className={styles.empty}>{emptyLabel}</span>
        </div>
        {actionLabel ? (
          <button type="button" className={styles.actionButton} onClick={onAction}>
            <i className={actionIcon} aria-hidden="true"></i>
            <span>{actionLabel}</span>
          </button>
        ) : null}
      </div>
    );
  }

  return (
    <div className={styles.bar}>
      <div className={styles.scroll}>
        {items.map((item) => {
          const isActive = item.id === activeId;
          const avatarStyle = item.avatarColor
            ? { "--avatar-color": item.avatarColor }
            : undefined;
          return (
            <button
              key={item.id}
              type="button"
              className={`${styles.item} ${isActive ? styles.itemActive : ""}`.trim()}
              aria-pressed={isActive}
              onClick={() => onToggle?.(item.id)}
            >
              <span
                className={`${avatarIndicatorStyles.wrapper} ${styles.avatarWrapper}`.trim()}
                style={avatarStyle}
              >
                {item.avatarUrl ? (
                  <img
                    src={item.avatarUrl}
                    alt={item.displayName}
                    className={styles.avatarImage}
                  />
                ) : (
                  <span className={styles.avatar} aria-hidden="true">
                    {item.initials}
                  </span>
                )}
                {item.hasUnseenContent ? (
                  <>
                    <span className={avatarIndicatorStyles.indicator} aria-hidden="true"></span>
                    <span className={avatarIndicatorStyles.visuallyHidden}>
                      {`${item.displayName} tiene publicaciones nuevas`}
                    </span>
                  </>
                ) : null}
              </span>
              <span className={styles.label} title={item.displayName}>
                {item.displayName}
              </span>
            </button>
          );
        })}
      </div>
      {actionLabel ? (
        <button type="button" className={styles.actionButton} onClick={onAction}>
          <i className={actionIcon} aria-hidden="true"></i>
          <span>{actionLabel}</span>
        </button>
      ) : null}
    </div>
  );
}
