import styles from "./HistoryPeoplePanel.module.css";

export default function HistoryPeoplePanel({ people, onOpenProfile }) {
  if (!people.length) {
    return <p className={styles.emptyState}>Sin seguimientos recientes de personas.</p>;
  }

  return (
    <ul className={styles.peopleList}>
      {people.map((person) => (
        <li key={person.id}>
          <article className={styles.personCard}>
            <button
              type="button"
              className={styles.personProfileButton}
              onClick={() => onOpenProfile(person)}
              aria-label={`Abrir perfil de ${person.displayName}`}
            >
              <span className={styles.personAvatar} aria-hidden="true">
                {person.initials}
              </span>
              <div className={styles.personInfo}>
                <span className={styles.personName}>{person.displayName}</span>
                <span className={styles.personHandle}>{person.handle}</span>
                <p className={styles.personBio}>{person.bio}</p>
              </div>
            </button>
            <button type="button" className={styles.followButton}>
              Seguir
            </button>
          </article>
        </li>
      ))}
    </ul>
  );
}
