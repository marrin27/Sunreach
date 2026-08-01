import styles from "./FeaturedSourcesPanel.module.css";
import { useI18n } from "@/i18n/I18nContext";
import { formatDisplayHandle } from "../../../utils/text";

/**
 * Reusable panel for featured profile sources in aside rails.
 *
 * Mirrors the Home suggested-sources module while including short profile
 * descriptions needed by the previous featured-creators design.
 */
export default function FeaturedSourcesPanel({
  title,
  titleId,
  items = [],
  headerActionLabel,
  headerActionIcon = "fa-solid fa-users",
  onHeaderAction,
  itemActionLabel,
  onItemClick,
  className = "",
}) {
  const { t } = useI18n();
  const resolvedItemActionLabel = itemActionLabel ?? t("aside.viewProfile");
  const sectionClassName = [styles.panel, className].filter(Boolean).join(" ");
  const sectionAriaProps = titleId ? { "aria-labelledby": titleId } : {};

  return (
    <section className={sectionClassName} {...sectionAriaProps}>
      <div className={styles.header}>
        <h2 id={titleId} className={styles.title}>
          {title}
        </h2>
        {headerActionLabel ? (
          <button
            type="button"
            className={styles.actionButton}
            onClick={() => onHeaderAction?.()}
          >
            {headerActionIcon ? (
              <i className={headerActionIcon} aria-hidden="true"></i>
            ) : null}
            {headerActionLabel}
          </button>
        ) : null}
      </div>

      <div className={styles.list}>
        {items.map((item) => {
          const avatarStyle = item.avatarColor
            ? { "--avatar-color": item.avatarColor }
            : undefined;

          return (
            <button
              key={item.id ?? item.handle ?? item.displayName}
              type="button"
              className={styles.item}
              onClick={() => onItemClick?.(item)}
              aria-label={t("aside.openProfileAria", { name: item.displayName })}
            >
              <span
                className={styles.avatar}
                style={avatarStyle}
                aria-hidden="true"
              >
                {item.initials}
              </span>
              <div className={styles.meta}>
                <span className={styles.name}>{item.displayName}</span>
                <span className={styles.handle}>{formatDisplayHandle(item.handle)}</span>
                {item.description ? (
                  <p className={styles.description}>{item.description}</p>
                ) : null}
              </div>
              {resolvedItemActionLabel ? (
                <span className={styles.itemAction}>{resolvedItemActionLabel}</span>
              ) : null}
            </button>
          );
        })}
      </div>
    </section>
  );
}
