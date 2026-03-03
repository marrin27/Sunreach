import { IconButton } from "../../../../../components/uiUtils/IconButton";
import styles from "./ForumDetailItemPanel.module.css";

export function ForumDetailItemPanel({
  title,
  countLabel,
  ariaLabel,
  backLabel,
  onBack,
  children,
}) {
  return (
    <section className={styles.newsDetailPanel} aria-label={ariaLabel}>
      <header className={styles.newsDetailHeader}>
        <IconButton
          className={styles.newsBackButton}
          icon="fa-solid fa-arrow-left"
          label={backLabel}
          onClick={onBack}
        />
        <div className={styles.newsDetailMeta}>
          <h1 className={styles.newsDetailTitle}>{title}</h1>
          <p className={styles.newsDetailCount}>{countLabel}</p>
        </div>
      </header>
      <div className={styles.newsDetailPosts}>{children}</div>
    </section>
  );
}
