import { NewsDetailPanel } from "@/components/posts";
import ContextNoticeBar from "@/components/bars/ContextNoticeBar";
import { SEARCH_INPUT_LIMITS } from "@/features/search/config/searchLimits";
import { ForumDetailProvider } from "../../contexts/ForumDetailContext";
import ForumDetailView from "../../ForumDetail";
import ForumsHomeTab from "../ForumsHomeTab/ForumsHomeTab";
import ForumsTopControls from "../ForumsTopControls/ForumsTopControls";
import ForumList from "../ForumList/ForumList";
import styles from "./ForumsMainContent.module.css";
import { useI18n } from "@/i18n/I18nContext";

/**
 * Chooses the active Forums main-column surface.
 *
 * Priority is detail forum, then home-post news detail, then overview/search
 * tabs. This keeps surface switching in one place while the controller owns the
 * state behind each branch.
 *
 * @param {Object} props - Main content props.
 * @param {Object} props.detailSelection - Forum/detail selection state.
 * @param {Object} props.filters - Forums filter and tab state.
 * @param {Array<Object>} props.forumsMainTabs - Main tab definitions.
 * @param {Array<Object>} props.forumsTopicFilters - Topic filter definitions.
 * @param {Object} props.navigation - Navigation handlers.
 * @param {Object} props.refs - Controller refs.
 * @returns {import("react").ReactElement} Active Forums main content.
 */
export default function ForumsMainContent({ detailSelection, filters, forumsMainTabs, forumsTopicFilters, navigation, refs }) {
  const { t } = useI18n();
  if (detailSelection.activeForum) {
    // Forum detail reads actions through context to avoid threading moderation,
    // post contracts, and route handlers through every detail part.
    return (
      <ForumDetailProvider value={detailSelection.forumDetailContextValue}>
        <ForumDetailView forum={detailSelection.activeForum} />
      </ForumDetailProvider>
    );
  }

  if (detailSelection.selectedHomeNews) {
    // Home post detail remains embedded in Forums so the user returns to the
    // selected forum post without losing filter state.
    return (
      <NewsDetailPanel
        news={detailSelection.selectedHomeNews}
        backButtonAriaLabel={t("forums.backToHome", {}, "Back to forums home")}
        onBack={detailSelection.handleCloseHomePostNewsDetail}
        visibilityRootRef={refs.scrollContainerRef}
        initialConversationMode={detailSelection.newsDetailConversationMode}
        autoFocusComposer={detailSelection.newsDetailConversationMode === "contribution"}
      />
    );
  }

  return (
    <div className={styles.mainContent}>
        <ForumsTopControls
          activeTab={filters.activeTab}
          activeTopicFilter={filters.activeTopicFilter}
          forumsMainTabs={forumsMainTabs}
          forumsTopicFilters={forumsTopicFilters}
        handleOpenCreateForumModal={detailSelection.handleOpenCreateForumModal}
          handleSearchSubmit={filters.handleSearchSubmit}
          handleSelectTab={filters.handleSelectTab}
          searchValue={filters.searchValue}
          onSelectTopicFilter={filters.setActiveTopicFilter}
          setSearchValue={filters.setSearchValue}
          searchMaxLength={SEARCH_INPUT_LIMITS.maxLength}
        />

      {filters.forumLimitNotice ? (
        <ContextNoticeBar
          text={filters.forumLimitNotice}
          actionLabel={t("buttons.close", {}, "Close")}
          actionAriaLabel={t("forums.closeNotice", {}, "Close warning")}
          onAction={filters.clearForumLimitNotice}
        />
      ) : null}

      {filters.submittedSearchQuery ? (
        <ForumList
          forums={detailSelection.searchedForums}
          showRoleChip={filters.activeTab !== "suggested"}
          getCurrentRoleLabel={filters.getCurrentRoleLabel}
          handleOpenForumDetail={detailSelection.handleOpenForumDetail}
          handleOpenProfile={navigation.handleOpenProfile}
          emptyMessage={t(
            "forums.emptySearch",
            { query: filters.submittedSearchQuery },
            `No results found for "${filters.submittedSearchQuery}".`
          )}
        />
      ) : filters.activeTab === "home" ? (
        <ForumsHomeTab
          activeForumPost={filters.activeForumPost}
          activeForumPostId={filters.activeForumPostId}
          postForumItems={filters.postForumItems}
          postBehaviorContract={filters.homePostBehaviorContract}
          handleSelectTab={filters.handleSelectTab}
          homePostNews={detailSelection.homePostNews}
          setActiveForumPostId={filters.setActiveForumPostId}
          onOpenProfile={navigation.handleOpenProfile}
          emptyMessage={t("forums.emptyHomeNews", {}, "No news yet in your forums.")}
          emptyDescription={t("forums.emptyDescription", {}, "Browse suggested forums to find communities you'd like to join.")}
          emptyIcon="fa-regular fa-newspaper"
          emptyIconLabel={t("forums.emptyIconAria", {}, "Forums")}
          emptyActionLabel={t("forums.discoverForums", {}, "Discover forums")}
          onEmptyAction={() => filters.handleSelectTab("suggested")}
        />
      ) : filters.activeTab === "my-forums" ? (
        <ForumList
          forums={detailSelection.forumsHomeForums}
          showRoleChip
          getCurrentRoleLabel={filters.getCurrentRoleLabel}
          handleOpenForumDetail={detailSelection.handleOpenForumDetail}
          handleOpenProfile={navigation.handleOpenProfile}
          emptyMessage={t("forums.emptyMyForums", {}, "You haven't joined any forums yet.")}
          emptyDescription={t("forums.emptyDescription", {}, "Browse suggested forums to find communities you'd like to join.")}
          emptyIcon="fa-solid fa-people-group"
          emptyIconLabel={t("forums.emptyIconAria", {}, "Forums")}
          emptyActionLabel={t("forums.discoverForums", {}, "Discover forums")}
          onEmptyAction={() => filters.handleSelectTab("suggested")}
        />
      ) : (
        <ForumList
          forums={detailSelection.suggestedForums}
          getCurrentRoleLabel={filters.getCurrentRoleLabel}
          handleOpenForumDetail={detailSelection.handleOpenForumDetail}
          handleOpenProfile={navigation.handleOpenProfile}
          emptyMessage={t("forums.emptySuggested", {}, "No suggested forums for this topic yet.")}
          emptyDescription={t("forums.emptyDescription", {}, "Browse suggested forums to find communities you'd like to join.")}
          emptyIcon="fa-solid fa-people-group"
          emptyIconLabel={t("forums.emptyIconAria", {}, "Forums")}
        />
      )}
    </div>
  );
}
