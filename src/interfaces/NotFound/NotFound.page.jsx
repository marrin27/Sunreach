import { Link } from "../../shared/navigation/routerHooks";
import { notFoundContent } from "./feature-data";
import styles from "./NotFound.module.css";

export default function NotFoundPage() {
  return (
    <main className={styles.wrapper}>
      <section className={styles.content} aria-labelledby="not-found-title">
        <h1 id="not-found-title" className={styles.title}>{notFoundContent.title}</h1>
        <p className={styles.description}>{notFoundContent.description}</p>
        <Link className={styles.homeLink} to="/home">{notFoundContent.homeLabel}</Link>
      </section>
    </main>
  );
}
