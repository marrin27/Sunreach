import layoutStyles from "../../shared/styles/AppLayout.module.css";
import threeColumnStyles from "../../shared/styles/ThreeColumnLayout.module.css";
import styles from "./Foros.module.css";
import shared from "../../shared/styles/PageScaffold.module.css";
import { NavigationSidebar } from "../../components/menus/NavigationSidebar";
import AsideSearch from "../../components/aside/AsideSearch";
import { TrendPanel } from "../../components/aside/TrendPanel";
import FeaturedSourcesPanel from "../../components/aside/FeaturedSourcesPanel";
import { ForumProfileProvider } from "../../shared/contexts/ForumProfileContext";
import { SidebarActionsProvider } from "../../shared/contexts/SidebarActionsContext";
import { ForosMainContent } from "./parts/ForosMainContent";
import { ForumEditorModal } from "./parts/ForumEditorModal";
import { useForosController } from "./Foros.logic";

export default function ForosPage(props) {
  const controller = useForosController(props);
  const { refs, topExploreTrends, featuredSources, forosMainTabs, forosTopicFilters, navigation, filters, detailSelection, editorState } = controller;

  return (
    <SidebarActionsProvider
      value={{
        onNavigate: navigation.handleNavigate,
        onAddNews: navigation.handleAddNews,
        onLogout: navigation.handleLogout,
      }}
    >
      <div className={`${layoutStyles.page} ${shared.page}`}>
        <div className={`${layoutStyles.layout} ${shared.layout}`}>
          <NavigationSidebar className={layoutStyles.sidebarRail} />

          <ForumProfileProvider onOpenProfile={navigation.handleOpenProfile}>
            <div
              ref={refs.scrollContainerRef}
              className={`${layoutStyles.contentRegion} ${threeColumnStyles.threeColumnLayout} ${styles.contentArea}`.trim()}
            >
              <div className={threeColumnStyles.threeColumnMain}>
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
              </div>

              <aside
                ref={refs.asideRef}
                className={`${threeColumnStyles.threeColumnAside} ${styles.rightRail}`.trim()}
                aria-label="foro"
              >
                <div className={threeColumnStyles.threeColumnAsideInner} data-aside-inner>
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
                </div>
              </aside>
            </div>
          </ForumProfileProvider>
        </div>

        <ForumEditorModal editorState={editorState} refs={refs} />
      </div>
    </SidebarActionsProvider>
  );
}
