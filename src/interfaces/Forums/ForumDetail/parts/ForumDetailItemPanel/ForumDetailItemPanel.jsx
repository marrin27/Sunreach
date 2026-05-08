import { IconButton } from "../../../../../components/uiUtils/IconButton";
import styles from "./ForumDetailItemPanel.module.css";

/**
 * Temporary detail panel used for grouped forum communication items.
 *
 * @param {Object} props - Panel props.
 * @param {string} props.title - Panel title.
 * @param {string} props.countLabel - Count/date label.
 * @param {string} props.ariaLabel - Accessible section label.
 * @param {string} props.backLabel - Back button label.
 * @param {Function} props.onBack - Back callback.
 * @param {import("react").ReactNode} props.children - Panel body.
 * @returns {import("react").ReactElement} Grouped communication panel.
 */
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
      <div className={styles.newsDetailNews}>{children}</div>
    </section>
  );
}
