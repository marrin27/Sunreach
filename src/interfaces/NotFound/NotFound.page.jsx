import { useI18n } from "@/i18n/I18nContext";
import styles from "./NotFound.module.css";

/**
 * Renders the localized fallback for unmatched application routes.
 *
 * @returns {JSX.Element}
 */
export default function NotFoundPage() {
  const { t } = useI18n();

  return (
    <main className={styles.wrapper}>
      <section className={styles.content} aria-labelledby="not-found-title">
        <h1 id="not-found-title" className={styles.title}>{t("notFound.title", {}, "Page not found")}</h1>
        <p className={styles.description}>{t("notFound.description", {}, "The URL you tried to open does not exist or is no longer available.")}</p>
        <a className={styles.homeLink} href="/home">{t("notFound.homeLabel", {}, "Go to Home")}</a>
      </section>
    </main>
  );
}
