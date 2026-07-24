import styles from "./AppBootSplash.module.css";

/**
 * Full-screen loading state shown while the app checks for an existing session
 * or waits on a lazy-loaded route chunk to download.
 *
 * @returns {import("react").ReactElement}
 */
export default function AppBootSplash() {
  return (
    <div className={styles.splash} role="status" aria-live="polite">
      <div className={styles.spinner} aria-hidden="true" />
      <span className={styles.label}>Cargando tu sesión…</span>
    </div>
  );
}