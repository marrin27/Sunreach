import { IconButton } from "../../../../../components/uiUtils/IconButton";
import { useI18n } from "../../../../../shared/contexts/I18nContext";
import styles from "./ForumDetailHeader.module.css";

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
