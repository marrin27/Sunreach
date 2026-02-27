import styles from "./EmptyState.module.css";

export default function EmptyState() {
  return (
    <p className={styles.emptyState}>
      No hay resultados disponibles en esta pestaña todavía.
    </p>
  );
}
