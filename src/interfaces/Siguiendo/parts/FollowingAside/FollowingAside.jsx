import threeColumnStyles from "../../../../shared/styles/ThreeColumnLayout.module.css";
import AsideSearch from "../../../../components/aside/AsideSearch";
import { TrendPanel } from "../../../../components/aside/TrendPanel";
import { FOLLOWING_SUGGESTIONS } from "../../../../shared/repositories/followingRepository";
import styles from "./FollowingAside.module.css";

export default function FollowingAside({
  asideRef,
  topExploreTrends,
  onNavigate,
  onOpenProfile,
  onAsideSearchSubmit,
}) {
  return (
    <aside
      ref={asideRef}
      className={`${threeColumnStyles.threeColumnAside} ${styles.asideRail}`.trim()}
      aria-label="Contexto de tus suscripciones"
    >
      <div className={threeColumnStyles.threeColumnAsideInner} data-aside-inner>
        <AsideSearch className={styles.asideSearch} onSubmit={onAsideSearchSubmit} />
        <TrendPanel
          title="Tendencias relacionadas"
          titleId="following-trends-title"
          items={topExploreTrends}
          onAction={() => onNavigate("Explorar")}
        />

        <section className={styles.insightCard} aria-labelledby="following-suggestions-title">
          <div className={styles.insightHeader}>
            <h2 id="following-suggestions-title" className={styles.insightTitle}>
              Sugerencias para seguir
            </h2>
            <button type="button" className={styles.insightLink} onClick={() => onNavigate("Explorar")}>
              Explorar fuentes
              <i className="fa-solid fa-users" aria-hidden="true"></i>
            </button>
          </div>

          <div className={styles.suggestionList}>
            {FOLLOWING_SUGGESTIONS.map((suggestion) => (
              <button
                key={suggestion.id}
                type="button"
                className={styles.suggestionItem}
                onClick={() => onOpenProfile(suggestion)}
                aria-label={`Abrir perfil de ${suggestion.displayName}`}
                style={{ "--avatar-color": suggestion.avatarColor }}
              >
                <span className={styles.suggestionAvatar} aria-hidden="true">
                  {suggestion.initials}
                </span>
                <div className={styles.suggestionMeta}>
                  <span className={styles.suggestionName}>{suggestion.displayName}</span>
                  <span className={styles.suggestionHandle}>{suggestion.handle}</span>
                  <span className={styles.suggestionReason}>{suggestion.reason}</span>
                </div>
                <span className={styles.suggestionAction}>Abrir ficha</span>
              </button>
            ))}
          </div>
        </section>
      </div>
    </aside>
  );
}
