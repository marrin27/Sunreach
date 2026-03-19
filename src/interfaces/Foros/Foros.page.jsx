import layoutStyles from "../../shared/styles/AppLayout.module.css";
import styles from "./Foros.module.css";
import shared from "../../shared/styles/PageScaffold.module.css";
import { NavigationSidebar } from "../../components/menus/NavigationSidebar";
import AsideSearch from "../../components/aside/AsideSearch";
import { TrendPanel } from "../../components/aside/TrendPanel";
import FeaturedSourcesPanel from "../../components/aside/FeaturedSourcesPanel";
import AppThreeColumnScreen from "../../components/layout/AppThreeColumnScreen";
import { ForumProfileProvider } from "../../shared/contexts/ForumProfileContext";
import { SidebarActionsProvider } from "../../shared/contexts/SidebarActionsContext";
import { ForosMainContent } from "./parts/ForosMainContent";
import { ForumEditorModal } from "./parts/ForumEditorModal";
import { useForosController } from "./logic";

export default function ForosPage(props) {
  const controller = useForosController(props);
  const { refs, topExploreTrends, featuredSources, forosMainTabs, forosTopicFilters, navigation, filters, detailSelection, editorState } = controller;

  const mainContent = (
    <section className={styles.forosFeed} aria-label="Foros">
      <div className={shared.scrollArea}>
        <ForosMainContent
          detailSelection={detailSelection}
          filters={filters}
          forosMainTabs={forosMainTabs}
          forosTopicFilters={forosTopicFilters}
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
        <section className={styles.forumRulesCard} aria-label="Normas del foro">
          <div className={styles.forumRulesCardHeader}>
            <h2 className={styles.forumRulesCardTitle}>Normas</h2>
          </div>
          <ol className={styles.forumRulesList}>
            {detailSelection.activeForumRules.map((rule, index) => (
              <li key={`${detailSelection.activeForum.id}-aside-rule-${index}`}>{rule}</li>
            ))}
          </ol>
        </section>
      ) : null}
      <TrendPanel title="Tendencias" items={topExploreTrends} />
      <FeaturedSourcesPanel
        title="Fuentes destacadas"
        titleId="foros-featured-sources-title"
        items={featuredSources}
        headerActionLabel="Ver todas las recomendaciones"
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
          sidebar={<NavigationSidebar className={layoutStyles.sidebarRail} />}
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
