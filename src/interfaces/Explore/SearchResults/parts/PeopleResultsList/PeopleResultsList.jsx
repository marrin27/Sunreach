import { getInitials } from "../../../../../utils/text";
import { getProfileByHandle } from "../../../../../repositories/profile/selectors";
import { useI18n } from "../../../../../contexts/I18nContext";
import styles from "./PeopleResultsList.module.css";

/**
 * Renders profile matches for Explore search.
 *
 * Search result rows can be lighter than full profile records, so profile open
 * actions resolve the canonical profile first and only use row data as a
 * fallback. That keeps navigation aligned with the global profile repository.
 *
 * @param {Object} props
 * @param {Array<Object>} props.people Search-backed person summaries.
 * @param {Function} [props.onOpenProfile] Callback that opens a resolved profile.
 * @returns {JSX.Element}
 */
export default function PeopleResultsList({ people, onOpenProfile }) {
  const { t } = useI18n();
  return (
    <section aria-label={t("search.relatedPeople", {}, "Personas relacionadas")}>
      <h2 className={styles.sectionTitle}>{t("search.people", {}, "Personas")}</h2>
      <ul className={styles.peopleList}>
        {people.map((person) => (
          <li key={person.id}>
            <article className={styles.personCard}>
              <button
                type="button"
                className={styles.personProfileButton}
                onClick={() => {
                  const fallbackProfile = {
                    displayName: person.name,
                    handle: person.handle,
                    initials: getInitials(person.name),
                  };
                  // Search rows are projections; profile screens must receive
                  // canonical repository data whenever it exists.
                  const resolvedProfile = getProfileByHandle(
                    person.handle,
                    fallbackProfile
                  );
                  onOpenProfile?.(resolvedProfile ?? fallbackProfile);
                }}
                aria-label={t("aside.openProfileAria", { name: person.name }, `Abrir perfil de ${person.name}`)}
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
                {t("following.follow", {}, "Seguir")}
              </button>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}
