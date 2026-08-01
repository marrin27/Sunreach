import AsideSearch from "../../../../components/aside/AsideSearch";
import { TrendPanel } from "../../../../components/aside/TrendPanel";
import { useI18n } from "@/i18n/I18nContext";
import { FOLLOWING_SUGGESTIONS } from "../../../../features/following/repositories/followingRepository";
import { formatDisplayHandle } from "../../../../utils/text";
import styles from "./FollowingAside.module.css";

/**
 * Renders the Following aside rail.
 *
 * The rail mirrors the standard app aside contract: global search first,
 * related trends second, then profile-backed suggestions. Suggestions come
 * from the following repository so the aside does not invent identities.
 *
 * @param {Object} props
 * @param {Array<Object>} props.topExploreTrends Trends shown in the rail.
 * @param {Function} props.onNavigate Section navigation callback.
 * @param {Function} props.onOpenProfile Profile open callback.
 * @param {Function} props.onAsideSearchSubmit Global search callback.
 * @returns {JSX.Element}
 */
export default function FollowingAside({
  topExploreTrends,
  onNavigate,
  onOpenProfile,
  onAsideSearchSubmit,
}) {
  const { t } = useI18n();
  return (
    <>
      <AsideSearch className={styles.asideSearch} onSubmit={onAsideSearchSubmit} />
      <TrendPanel
        title={t("following.relatedTrendsTitle", {}, "Tendencias relacionadas")}
        titleId="following-trends-title"
        items={topExploreTrends}
        onAction={() => onNavigate("Explorar")}
      />

      <section className={styles.insightCard} aria-labelledby="following-suggestions-title">
        <div className={styles.insightHeader}>
          <h2 id="following-suggestions-title" className={styles.insightTitle}>
            {t("following.suggestionsTitle", {}, "Sugerencias para seguir")}
          </h2>
          <button type="button" className={styles.insightLink} onClick={() => onNavigate("Explorar")}>
            {t("following.exploreSources", {}, "Explorar fuentes")}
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
              aria-label={t("aside.openProfileAria", { name: suggestion.displayName }, `Abrir perfil de ${suggestion.displayName}`)}
              style={{ "--avatar-color": suggestion.avatarColor }}
            >
              <span className={styles.suggestionAvatar} aria-hidden="true">
                {suggestion.initials}
              </span>
              <div className={styles.suggestionMeta}>
                <span className={styles.suggestionName}>{suggestion.displayName}</span>
                <span className={styles.suggestionHandle}>{formatDisplayHandle(suggestion.handle)}</span>
                <span className={styles.suggestionReason}>{suggestion.reason}</span>
              </div>
              <span className={styles.suggestionAction}>{t("common.openProfile", {}, "Abrir ficha")}</span>
            </button>
          ))}
        </div>
      </section>
    </>
  );
}
