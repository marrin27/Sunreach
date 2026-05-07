import styles from "./Forums.module.css";
import shared from "../../styles/PageScaffold.module.css";
import { NavigationSidebar } from "../../components/menus/NavigationSidebar";
import AsideSearch from "../../components/aside/AsideSearch";
import { TrendPanel } from "../../components/aside/TrendPanel";
import FeaturedSourcesPanel from "../../components/aside/FeaturedSourcesPanel";
import AppThreeColumnScreen from "../../layout/AppThreeColumnScreen";
import { ForumProfileProvider } from "./contexts/ForumProfileContext";
import { SidebarActionsProvider } from "@/components/menus/NavigationSidebar/context/SidebarActionsContext";
import ForumsMainContent from "./parts/ForumsMainContent/ForumsMainContent";
import ForumEditorModal from "./parts/ForumEditorModal/ForumEditorModal";
import { useForumsController } from "./hooks";
import { useI18n } from "../../contexts/I18nContext";

/**
 * Forums interface.
 *
 * Composes the forums overview/detail surfaces, shared aside rail, profile
 * navigation provider, and forum editor modal. State and mutations are owned by
 * `useForumsController`; this page wires the shell and high-level regions.
 *
 * @param {Object} props - Route/controller props.
 * @returns {import("react").ReactElement} Forums screen.
 */
export default function ForumsPage(props) {
  const { t } = useI18n();
  const controller = useForumsController(props);
  const { refs, topExploreTrends, featuredSources, forumsMainTabs, forumsTopicFilters, navigation, filters, detailSelection, editorState } = controller;

  const mainContent = (
    <section className={styles.forumsFeed} aria-label={t("forums.mainSectionLabel", {}, "Foros")}>
      <div className={shared.scrollArea}>
        <ForumsMainContent
          detailSelection={detailSelection}
          filters={filters}
          forumsMainTabs={forumsMainTabs}
          forumsTopicFilters={forumsTopicFilters}
          navigation={navigation}
          refs={refs}
        />
      </div>
    </section>
  );

  const asideContent = (
    <>
      <AsideSearch onSubmit={navigation.handleAsideSearchSubmit} />
      {detailSelection.activeForumRules.length ? (
        // Forum detail is the only Forums surface that adds rules to the aside;
        // the standard search/trends/sources blocks remain present below.
        <section className={styles.forumRulesCard} aria-label={t("forums.rulesCardLabel", {}, "Normas del foro")}>
          <div className={styles.forumRulesCardHeader}>
            <h2 className={styles.forumRulesCardTitle}>{t("forum.rules", {}, "Normas")}</h2>
          </div>
          <ol className={styles.forumRulesList}>
            {detailSelection.activeForumRules.map((rule, index) => (
              <li key={`${detailSelection.activeForum.id}-aside-rule-${index}`}>{rule}</li>
            ))}
          </ol>
        </section>
      ) : null}
      <TrendPanel title={t("forums.trendsTitle", {}, "Tendencias")} items={topExploreTrends} />
      <FeaturedSourcesPanel
        title={t("forums.featuredSourcesTitle", {}, "Fuentes destacadas")}
        titleId="forums-featured-sources-title"
        items={featuredSources}
        headerActionLabel={t("common.viewAllRecommendations", {}, "Ver todas las recomendaciones")}
        onItemClick={(item) => navigation.handleOpenProfile(item)}
      />
    </>
  );

  return (
    <SidebarActionsProvider
      value={{
        onNavigate: navigation.handleNavigate,
        onAddNews: navigation.handleAddNews,
        onLogout: navigation.handleLogout,
      }}
    >
      <ForumProfileProvider onOpenProfile={navigation.handleOpenProfile}>
        <AppThreeColumnScreen
          sidebar={<NavigationSidebar />}
          main={mainContent}
          aside={asideContent}
          scrollContainerRef={refs.scrollContainerRef}
          asideRef={refs.asideRef}
          pageClassName={shared.page}
          layoutClassName={shared.layout}
          contentClassName={styles.contentArea}
          asideClassName={styles.rightRail}
        />
      </ForumProfileProvider>

      <ForumEditorModal editorState={editorState} refs={refs} />
    </SidebarActionsProvider>
  );
}
