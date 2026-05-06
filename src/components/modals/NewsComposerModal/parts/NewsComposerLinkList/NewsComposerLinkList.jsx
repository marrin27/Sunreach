import styles from "./NewsComposerLinkList.module.css";
import { useI18n } from "../../../../../contexts/I18nContext";

/**
 * Displays composer link attachments with optional remove controls.
 *
 * @param {object} props
 * @param {Array<object>} props.links Composer link items.
 * @param {Function} [props.onRemove] Remove callback for link ids.
 * @param {boolean} [props.canEdit=false] Whether remove controls are enabled.
 * @returns {import("react").ReactElement|null} Link list or null when empty.
 */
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
