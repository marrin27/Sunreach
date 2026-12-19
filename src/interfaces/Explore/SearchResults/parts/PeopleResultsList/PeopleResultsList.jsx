import HighlightedText from "@/components/texts/HighlightedText";
import YouBadge from "@/components/users/YouBadge";
import Avatar from "@/components/users/Avatar/Avatar";
import LoadMoreButton from "@/components/buttons/LoadMoreButton";
import { formatDisplayHandle, getInitials } from "@/utils/text";
import { resolveUserByHandle } from "@/features/user/repositories/selectors";
import { useI18n } from "@/i18n/I18nContext";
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
 * @param {{hasMore: boolean, isLoading: boolean, error: *, onLoadMore: Function}|null} [props.loadMore] Pagination control.
 * @returns {JSX.Element}
 */
export default function PeopleResultsList({ people, onOpenProfile, loadMore = null }) {
  const { t } = useI18n();
  return (
    <section aria-label={t("search.relatedPeople", {}, "Related people")}>
      <h2 className={styles.sectionTitle}>{t("search.people", {}, "People")}</h2>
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
                  const resolvedUser = resolveUserByHandle(person.handle, { allowFallback: true, fallbackUser: fallbackProfile });
                  onOpenProfile?.(resolvedUser ?? fallbackProfile);
                }}
                aria-label={t("aside.openProfileAria", { name: person.name }, `Open profile of ${person.name}`)}
              >
                <Avatar
                  avatarUrl={person.avatarUrl}
                  displayName={person.name}
                  handle={person.handle}
                  className={styles.personAvatar}
                  decorative
                />
                <div className={styles.personInfo}>
                  <span className={styles.personName}><HighlightedText text={person.name} /><YouBadge handle={person.handle} /></span>
                  <span className={styles.personHandle}><HighlightedText text={formatDisplayHandle(person.handle)} /></span>
                  <p className={styles.personBio}><HighlightedText text={person.bio} /></p>
                </div>
              </button>
              <button type="button" className={styles.followButton}>
                {t("following.follow", {}, "Follow")}
              </button>
            </article>
          </li>
        ))}
      </ul>
      {loadMore && (loadMore.hasMore || loadMore.error) ? (
        <LoadMoreButton
          label={t("search.loadMorePeople", {}, "Show more people")}
          isLoading={loadMore.isLoading}
          error={loadMore.error}
          onClick={loadMore.onLoadMore}
        />
      ) : null}
    </section>
  );
}
