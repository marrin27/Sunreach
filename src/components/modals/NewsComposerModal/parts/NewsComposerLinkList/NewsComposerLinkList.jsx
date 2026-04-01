import styles from "./NewsComposerLinkList.module.css";
import { useI18n } from "../../../../../shared/contexts/I18nContext";

export default function NewsComposerLinkList({ links, onRemove, canEdit = false }) {
  const { t } = useI18n();
  if (!links.length) {
    return null;
  }

  return (
    <ul className={styles.composerLinkList}>
      {links.map((item) => (
        <li key={item.id} className={styles.composerLinkItem}>
          <span className={styles.composerLinkIcon} aria-hidden="true">
            <i className="fa-solid fa-link"></i>
          </span>
          <a href={item.url} target="_blank" rel="noopener noreferrer">
            {item.url}
          </a>
          {canEdit ? (
            <button
              type="button"
              className={styles.composerRemoveLink}
              onClick={() => onRemove?.(item.id)}
              aria-label={t("composer.removeLinkLabel", {}, "Quitar enlace")}
            >
              <i className="fa-solid fa-xmark" aria-hidden="true"></i>
            </button>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
