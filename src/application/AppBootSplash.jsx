import styles from "./AppBootSplash.module.css";
import { useI18n } from "@/i18n/I18nContext";

/**
 * Full-screen loading state shown while the app checks for an existing session
 * or waits on a lazy-loaded route chunk to download.
 *
 * @returns {import("react").ReactElement}
 */
export default function AppBootSplash() {
  const { t } = useI18n();

  return (
    <div className={styles.splash} role="status" aria-live="polite">
      <div className={styles.spinner} aria-hidden="true" />
      <span className={styles.label}>{t("app.loadingSession", {}, "Loading your session…")}</span>
    </div>
  );
}