import { useI18n } from "@/i18n/I18nContext";
import styles from "./AppConnectionError.module.css";

/**
 * Full-screen error shown when the app starts but the backend cannot be
 * reached, so the user sees what happened instead of a blank or login page.
 *
 * @param {Object} props
 * @param {Function} props.onRetry Called when the user asks to try again.
 * @returns {import("react").ReactElement}
 */
export default function AppConnectionError({ onRetry }) {
  const { t } = useI18n();

  return (
    <main className={styles.wrapper}>
      <section className={styles.content} role="alert" aria-labelledby="connection-error-title">
        <i className={`fa-solid fa-plug-circle-exclamation ${styles.icon}`} aria-hidden="true"></i>
        <h1 id="connection-error-title" className={styles.title}>
          {t("app.connectionErrorTitle", {}, "Cannot reach the server")}
        </h1>
        <p className={styles.description}>
          {t(
            "app.connectionErrorDescription",
            {},
            "We could not connect to the backend. Check your connection or try again in a moment."
          )}
        </p>
        <button type="button" className={styles.retryButton} onClick={onRetry}>
          {t("app.connectionErrorRetry", {}, "Try again")}
        </button>
      </section>
    </main>
  );
}
