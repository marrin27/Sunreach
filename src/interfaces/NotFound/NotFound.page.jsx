import { notFoundContent } from "./feature-data";
import styles from "./NotFound.module.css";

export default function NotFoundPage() {
  return (
    <main className={styles.wrapper}>
      <section className={styles.content} aria-labelledby="not-found-title">
        <h1 id="not-found-title" className={styles.title}>{notFoundContent.title}</h1>
        <p className={styles.description}>{notFoundContent.description}</p>
        <a className={styles.homeLink} href="/home">{notFoundContent.homeLabel}</a>
      </section>
    </main>
  );
}
