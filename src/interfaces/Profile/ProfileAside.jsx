import AsideSearch from "../../components/AsideSearch";
import threeColumnStyles from "../../shared/styles/ThreeColumnLayout.module.css";
import { getProfileByHandle } from "../../shared/data/profiles";

export function ProfileAside({ asideRef, profile, styles, onAsideSearchSubmit, onProfileOpen }) {
  return (
    <aside
      ref={asideRef}
      className={`${threeColumnStyles.threeColumnAside} ${styles.profileAside}`.trim()}
      aria-label="Contexto del perfil"
    >
      <div className={threeColumnStyles.threeColumnAsideInner} data-aside-inner>
        <AsideSearch className={styles.asideSearch} onSubmit={onAsideSearchSubmit} />

        {profile.highlights?.length ? (
          <section className={styles.recommendationCard}>
            <h2 className={styles.cardTitle}>Reconocimientos</h2>
            <ul className={styles.highlightList}>
              {profile.highlights.map((item, index) => (
                <li key={`${profile.id}-highlight-${index}`} className={styles.highlightListItem}>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        ) : (
          <section className={styles.recommendationCard}>
            <h2 className={styles.cardTitle}>Reconocimientos</h2>
            <p className={styles.emptyAsideMessage}>
              Este perfil aún no ha compartido logros destacados.
            </p>
          </section>
        )}

        {profile.recommendedProfiles?.length ? (
          <section className={styles.recommendationCard}>
            <h2 className={styles.cardTitle}>Perfiles relacionados</h2>
            <ul className={styles.recommendedList}>
              {profile.recommendedProfiles.map((recommended) => (
                <li key={recommended.id} className={styles.recommendedItem}>
                  <button
                    type="button"
                    className={styles.recommendedAvatarButton}
                    onClick={() => {
                      const resolvedProfile = getProfileByHandle(recommended.handle, recommended);
                      onProfileOpen(resolvedProfile ?? recommended);
                    }}
                    aria-label={`Abrir perfil de ${recommended.displayName}`}
                  >
                    <span className={styles.recommendedAvatar} aria-hidden="true">
                      {recommended.initials}
                    </span>
                  </button>
                  <div className={styles.recommendedMeta}>
                    <span className={styles.recommendedName}>{recommended.displayName}</span>
                    <span className={styles.recommendedHandle}>{recommended.handle}</span>
                    {recommended.description ? (
                      <p className={styles.recommendedDescription}>{recommended.description}</p>
                    ) : null}
                  </div>
                  <button type="button" className={styles.recommendedAction}>
                    Seguir
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ) : (
          <section className={styles.recommendationCard}>
            <h2 className={styles.cardTitle}>Perfiles relacionados</h2>
            <p className={styles.emptyAsideMessage}>
              Todavía no hay sugerencias relacionadas con esta cuenta.
            </p>
          </section>
        )}
      </div>
    </aside>
  );
}
