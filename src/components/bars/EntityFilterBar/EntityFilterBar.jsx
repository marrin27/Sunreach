import AvatarPresenceIndicator from "../../users/AvatarPresenceIndicator";
import Avatar from "../../users/Avatar";
import styles from "./EntityFilterBar.module.css";
import { useI18n } from "@/i18n/I18nContext";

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
 * @param {boolean} [props.isLoading=false] - Hides the empty label while items are still loading.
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
  isLoading = false,
  mediaVariant = "avatar",
}) {
  const { t } = useI18n();
  const isBannerVariant = mediaVariant === "banner";

  if (!items.length) {
    return (
      <div className={`${styles.bar} ${isBannerVariant ? styles.barBanner : ""}`.trim()}>
        <div className={styles.scroll}>
          <span className={styles.empty} aria-busy={isLoading || undefined}>
            {isLoading ? "" : emptyLabel}
          </span>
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
              <AvatarPresenceIndicator
                className={styles.avatarWrapper}
                hasIndicator={!isBannerVariant && item.hasUnseenContent}
                indicatorLabel={t("following.hasNewPosts", { name: item.displayName }, `${item.displayName} tiene publicaciones nuevas`)}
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
                ) : (
                  <Avatar
                    avatarUrl={item.avatarUrl}
                    displayName={item.displayName}
                    handle={item.handle}
                    className={styles.avatarImage}
                  />
                )}
              </AvatarPresenceIndicator>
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
