import styles from "./FeaturedSourcesPanel.module.css";
import { useI18n } from "../../../shared/contexts/I18nContext";

/**
 * Panel reutilizable para mostrar fuentes destacadas en el aside.
 * Replica el módulo de "Fuentes sugeridas" de la portada y añade
 * la descripción corta de cada perfil para unificarlo con el diseño
 * anterior de "Creadoras destacadas".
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
  const resolvedItemActionLabel = itemActionLabel ?? t("aside.viewProfile", {}, "Ver perfil");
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
              aria-label={t("aside.openProfileAria", { name: item.displayName }, `Abrir perfil de ${item.displayName}`)}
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
                <span className={styles.handle}>{item.handle}</span>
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
