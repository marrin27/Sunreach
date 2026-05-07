import { IconButton } from "../../../../../components/uiUtils/IconButton";
import { useI18n } from "../../../../../contexts/I18nContext";
import styles from "./ForumDetailHeader.module.css";

/**
 * Fixed top bar for forum detail.
 *
 * @param {Object} props - Header props.
 * @param {string} props.title - Forum title.
 * @param {Function} props.onBack - Back callback.
 * @returns {import("react").ReactElement} Forum detail header.
 */
export function ForumDetailHeader({ title, onBack }) {
  const { t } = useI18n();
  
  return (
    <header className={styles.detailHeaderBar}>
      <div className={styles.headerRow}>
        <IconButton icon="fa-solid fa-arrow-left" label={t("forums.backToForums", {}, "Volver a foros")} onClick={onBack} />
        <div className={styles.headerMeta}>
          <span className={styles.headerTitle}>{title}</span>
        </div>
      </div>
    </header>
  );
}
