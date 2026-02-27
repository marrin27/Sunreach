import { getInitials } from "../../../../shared/utils/trends";
import styles from "./PeopleResultsList.module.css";
import { resolvePersonProfile } from "./PeopleResultsList.logic";

export default function PeopleResultsList({ people, onOpenProfile }) {
  return (
    <section aria-label="Personas relacionadas">
      <h2 className={styles.sectionTitle}>Personas</h2>
      <ul className={styles.peopleList}>
        {people.map((person) => {
          const { resolvedProfile } = resolvePersonProfile(person);

          return (
            <li key={person.id}>
              <article className={styles.personCard}>
                <button
                  type="button"
                  className={styles.personProfileButton}
                  onClick={() => {
                    onOpenProfile?.(resolvedProfile);
                  }}
                  aria-label={`Abrir perfil de ${person.name}`}
                >
                  <span className={styles.personAvatar} aria-hidden="true">
                    {getInitials(person.name)}
                  </span>
                  <div className={styles.personInfo}>
                    <span className={styles.personName}>{person.name}</span>
                    <span className={styles.personHandle}>{person.handle}</span>
                    <p className={styles.personBio}>{person.bio}</p>
                  </div>
                </button>
                <button type="button" className={styles.followButton}>
                  Seguir
                </button>
              </article>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
