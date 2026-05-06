import avatarIndicatorStyles from "../../../styles/AvatarPresenceIndicator.module.css";
import styles from "./EntityFilterBar.module.css";
import { useI18n } from "../../../contexts/I18nContext";

/**
 * EntityFilterBar component.
 *
 * Renders a bar of entity filters with avatars or banners, and an action button.
 *
 * @param {Object} props - Component props.
 * @param {Array} [props.items=[]] - Array of entity items.
 * @param {string} [props.activeId=null] - Active entity ID.
 * @param {Function} props.onToggle - Callback to toggle entity.
 * @param {string} props.actionLabel - Label for action button.
 * @param {string} [props.actionIcon="fa-solid fa-plus"] - Icon for action button.
 * @param {Function} props.onAction - Callback for action.
 * @param {string} [props.emptyLabel=""] - Label when empty.
 * @param {string} [props.mediaVariant="avatar"] - Media variant.
 * @returns {import("react").ReactElement} The filter bar.
 */
export default function EntityFilterBar({
  items = [],
  activeId = null,
  onToggle,
  actionLabel,
  actionIcon = "fa-solid fa-plus",
  onAction,
  emptyLabel = "",
  mediaVariant = "avatar",
}) {
  const { t } = useI18n();
  const isBannerVariant = mediaVariant === "banner";

  if (!items.length) {
    return (
      <div className={`${styles.bar} ${isBannerVariant ? styles.barBanner : ""}`.trim()}>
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
    <div className={`${styles.bar} ${isBannerVariant ? styles.barBanner : ""}`.trim()}>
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
              className={`${styles.item} ${isActive ? styles.itemActive : ""} ${
                isBannerVariant ? styles.itemBanner : ""
              }`.trim()}
              aria-pressed={isActive}
              onClick={() => onToggle?.(item.id)}
            >
              <span
                className={`${avatarIndicatorStyles.wrapper} ${styles.avatarWrapper}`.trim()}
                style={avatarStyle}
              >
                {isBannerVariant ? (
                  <span className={styles.bannerFrame}>
                    {item.avatarUrl ? (
                      <img
                        src={item.avatarUrl}
                        alt={item.displayName}
                        className={styles.bannerImage}
                      />
                    ) : (
                      <span className={styles.bannerFallback} aria-hidden="true">
                        {item.initials}
                      </span>
                    )}
                  </span>
                ) : item.avatarUrl ? (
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
                {!isBannerVariant && item.hasUnseenContent ? (
                  <>
                    <span className={avatarIndicatorStyles.indicator} aria-hidden="true"></span>
                    <span className={avatarIndicatorStyles.visuallyHidden}>
                      {t("following.hasNewPosts", { name: item.displayName }, `${item.displayName} tiene publicaciones nuevas`)}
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
