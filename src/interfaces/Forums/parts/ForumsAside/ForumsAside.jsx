import StandardAside from "@/components/aside/StandardAside";
import { useI18n } from "@/i18n/I18nContext";
import styles from "./ForumsAside.module.css";

/**
 * Aside for Forums.
 *
 * Adds an optional forum-rules block between search and trends when a forum
 * detail is active; otherwise mirrors the standard search/trends/sources
 * composition.
 *
 * @param {Object} props - Aside props.
 * @param {Function} props.onAsideSearchSubmit - Aside search submit callback.
 * @param {Array<string>} props.activeForumRules - Rules of the active forum, if any.
 * @param {string} [props.activeForumId] - Active forum id, used for rule keys.
 * @param {Array<Object>} props.topExploreTrends - Trend panel items.
 * @param {Array<Object>} props.featuredSources - Featured source profiles.
 * @param {boolean} props.featuredSourcesError - Whether featured sources failed to load.
 * @param {Function} props.onOpenProfile - Source item click callback.
 * @returns {import("react").ReactElement} Forums aside.
 */
export default function ForumsAside({
  onAsideSearchSubmit,
  activeForumRules = [],
  activeForumId,
  topExploreTrends,
  featuredSources,
  featuredSourcesError,
  onOpenProfile,
}) {
  const { t } = useI18n();
  return (
    <StandardAside
      search={{ onSubmit: onAsideSearchSubmit }}
      betweenSearchAndTrend={
        activeForumRules.length ? (
          <section className={styles.forumRulesCard} aria-label={t("forums.rulesCardLabel", {}, "Normas del forum")}>
            <div className={styles.forumRulesCardHeader}>
              <h2 className={styles.forumRulesCardTitle}>{t("forum.rules", {}, "Normas")}</h2>
            </div>
            <ol className={styles.forumRulesList}>
              {activeForumRules.map((rule, index) => (
                <li key={`${activeForumId}-aside-rule-${index}`}>{rule}</li>
              ))}
            </ol>
          </section>
        ) : null
      }
      trend={{ title: t("forums.trendsTitle", {}, "Trends"), items: topExploreTrends }}
      sources={{
        title: t("forums.featuredSourcesTitle", {}, "Fuentes destacadas"),
        titleId: "forums-featured-sources-title",
        items: featuredSources,
        error: featuredSourcesError,
        headerActionLabel: t("common.viewAllRecommendations", {}, "View all recommendations"),
        onItemClick: onOpenProfile,
      }}
    />
  );
}
