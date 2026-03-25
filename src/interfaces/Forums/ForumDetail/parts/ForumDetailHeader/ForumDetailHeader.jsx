import { IconButton } from "../../../../../components/uiUtils/IconButton";
import styles from "./ForumDetailHeader.module.css";

export function ForumDetailHeader({ title, onBack }) {
  return (
    <header className={styles.detailHeaderBar}>
      <div className={styles.headerRow}>
        <IconButton icon="fa-solid fa-arrow-left" label="Volver a foros" onClick={onBack} />
        <div className={styles.headerMeta}>
          <span className={styles.headerTitle}>{title}</span>
        </div>
      </div>
    </header>
  );
}
