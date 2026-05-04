import { useI18n } from "../../contexts/I18nContext";
import styles from "./NotFound.module.css";

export default function NotFoundPage() {
  const { t } = useI18n();

  return (
    <main className={styles.wrapper}>
      <section className={styles.content} aria-labelledby="not-found-title">
        <h1 id="not-found-title" className={styles.title}>{t("notFound.title", {}, "Página no encontrada")}</h1>
        <p className={styles.description}>{t("notFound.description", {}, "La URL que intentaste abrir no existe o ya no está disponible.")}</p>
        <a className={styles.homeLink} href="/home">{t("notFound.homeLabel", {}, "Ir a Inicio")}</a>
      </section>
    </main>
  );
}
