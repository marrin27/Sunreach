import { useI18n } from "@/i18n/I18nContext";
import UserHandle from "@/components/uiUtils/UserHandle";
import YouBadge from "@/components/uiUtils/YouBadge";
import EmptyState from "@/components/feedback/EmptyState";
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
 * @param {boolean} [props.isLoading=false] - Shows a loading status instead of the empty state while history loads.
 * @returns {import("react").ReactElement} People history panel.
 */
export default function HistoryPeoplePanel({ people, isLoading = false, onOpenProfile, emptyActionLabel, onEmptyAction }) {
  const { t } = useI18n();
  if (isLoading && !people.length) {
    return <p role="status">{t("messages.loadingContent", {}, "Loading content...")}</p>;
  }

  if (!people.length) {
    return (
      <EmptyState
        icon="fa-solid fa-user-group"
        iconLabel={t("history.emptyIconAria", {}, "History")}
        title={t("history.emptyPeopleRecent", {}, "No recent people follows.")}
        description={t("history.emptyDescriptionPeople", {}, "Follow profiles to see who you've connected with recently.")}
        actionLabel={emptyActionLabel}
        onAction={onEmptyAction}
      />
    );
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
              aria-label={t("aside.openProfileAria", { name: person.displayName }, `Open profile of ${person.displayName}`)}
            >
              <span className={styles.personAvatar} aria-hidden="true">
                {person.initials}
              </span>
              <div className={styles.personInfo}>
                <span className={styles.personName}>{person.displayName}<YouBadge handle={person.handle} /></span>
                <UserHandle handle={person.handle} className={styles.personHandle} />
                <p className={styles.personBio}>{person.bio}</p>
              </div>
            </button>
            <button type="button" className={styles.followButton}>
              {t("following.follow", {}, "Follow")}
            </button>
          </article>
        </li>
      ))}
    </ul>
  );
}
