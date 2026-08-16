import styles from "./Forums.module.css";
import { NavigationSidebar } from "../../components/menus/NavigationSidebar";
import ForumsAside from "./parts/ForumsAside/ForumsAside";
import AppThreeColumnScreen from "../../layout/AppThreeColumnScreen";
import { ForumProfileProvider } from "./contexts/ForumProfileContext";
import { SidebarActionsProvider } from "@/components/menus/NavigationSidebar/context/SidebarActionsContext";
import ForumsMainContent from "./parts/ForumsMainContent/ForumsMainContent";
import ForumEditorModal from "./parts/ForumEditorModal/ForumEditorModal";
import { useForumsController } from "./hooks";
import { useI18n } from "@/i18n/I18nContext";

/**
 * Forums interface.
 *
 * Composes the forums overview/detail surfaces, shared aside, profile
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

  const forumsMain = (
    <section className={styles.forumsFeed} aria-label={t("forums.mainSectionLabel", {}, "Forums")}>
      <div className={styles.scrollArea}>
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

  const forumsAside = (
    <ForumsAside
      onAsideSearchSubmit={navigation.handleAsideSearchSubmit}
      activeForumRules={detailSelection.activeForumRules}
      activeForumId={detailSelection.activeForum?.id}
      topExploreTrends={topExploreTrends}
      featuredSources={featuredSources}
      onOpenProfile={navigation.handleOpenProfile}
    />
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
          main={forumsMain}
          aside={forumsAside}
          scrollContainerRef={refs.scrollContainerRef}
          asideRef={refs.asideRef}
          pageClassName={styles.forumsPage}
          layoutClassName={styles.forumsLayout}
          contentClassName={styles.contentArea}
          asideClassName={styles.rightRail}
        />
      </ForumProfileProvider>

      <ForumEditorModal editorState={editorState} refs={refs} />
    </SidebarActionsProvider>
  );
}
