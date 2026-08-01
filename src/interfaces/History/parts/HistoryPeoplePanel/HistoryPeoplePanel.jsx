import { useI18n } from "@/i18n/I18nContext";
import { formatDisplayHandle } from "../../../../utils/text";
import styles from "./HistoryPeoplePanel.module.css";

/**
 * Renders recently visited or followed profiles in History.
 *
 * Profile cards pass the full repository-backed profile projection to the
 * controller, which resolves the canonical profile before navigating away.
 *
 * @param {Object} props - Panel props.
 * @param {Array<Object>} props.people - Profile entries visible in History.
 * @param {Function} props.onOpenProfile - Profile navigation callback.
 * @returns {import("react").ReactElement} People history panel.
 */
export default function HistoryPeoplePanel({ people, onOpenProfile }) {
  const { t } = useI18n();
  if (!people.length) {
    return <p className={styles.emptyState}>{t("history.emptyPeopleRecent", {}, "Sin seguimientos recientes de personas.")}</p>;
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
              aria-label={t("aside.openProfileAria", { name: person.displayName }, `Abrir perfil de ${person.displayName}`)}
            >
              <span className={styles.personAvatar} aria-hidden="true">
                {person.initials}
              </span>
              <div className={styles.personInfo}>
                <span className={styles.personName}>{person.displayName}</span>
                <span className={styles.personHandle}>{formatDisplayHandle(person.handle)}</span>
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
  );
}
