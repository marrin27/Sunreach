import { NewsDetailPanel } from "../../../../components/feeds";
import ContextNoticeBar from "../../../../components/uiUtils/ContextNoticeBar";
import { SEARCH_INPUT_LIMITS } from "../../../../components/uiUtils/searchLimits";
import { ForumDetailProvider } from "../../contexts/ForumDetailContext";
import ForumDetailView from "../../ForumDetail";
import ForumsHomeTab from "../ForumsHomeTab/ForumsHomeTab";
import ForumsTopControls from "../ForumsTopControls/ForumsTopControls";
import ForumList from "../ForumList/ForumList";
import styles from "./ForumsMainContent.module.css";
import { useI18n } from "../../../../contexts/I18nContext";

export default function ForumsMainContent({ detailSelection, filters, forumsMainTabs, forumsTopicFilters, navigation, refs }) {
  const { t } = useI18n();
  if (detailSelection.activeForum) {
    return (
      <ForumDetailProvider value={detailSelection.forumDetailContextValue}>
        <ForumDetailView forum={detailSelection.activeForum} />
      </ForumDetailProvider>
    );
  }

  if (detailSelection.selectedHomeNews) {
    return (
      <NewsDetailPanel
        news={detailSelection.selectedHomeNews}
        backButtonAriaLabel={t("forums.backToHome", {}, "Volver al inicio de foros")}
        onBack={detailSelection.handleCloseHomeFeedNewsDetail}
        visibilityRootRef={refs.scrollContainerRef}
        initialConversationMode={detailSelection.newsDetailConversationMode}
        autoFocusComposer={detailSelection.newsDetailConversationMode === "discursion"}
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
          actionLabel={t("buttons.close", {}, "Cerrar")}
          actionAriaLabel={t("forums.closeNotice", {}, "Cerrar aviso")}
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
        />
      ) : filters.activeTab === "home" ? (
        <ForumsHomeTab
          activeForumFeed={filters.activeForumFeed}
          activeForumFeedId={filters.activeForumFeedId}
          feedForumItems={filters.feedForumItems}
          feedBehaviorContract={filters.homeFeedBehaviorContract}
          handleSelectTab={filters.handleSelectTab}
          homeFeedNews={detailSelection.homeFeedNews}
          setActiveForumFeedId={filters.setActiveForumFeedId}
          onOpenProfile={navigation.handleOpenProfile}
        />
      ) : filters.activeTab === "my-forums" ? (
        <ForumList
          forums={detailSelection.forumsHomeForums}
          showRoleChip
          getCurrentRoleLabel={filters.getCurrentRoleLabel}
          handleOpenForumDetail={detailSelection.handleOpenForumDetail}
          handleOpenProfile={navigation.handleOpenProfile}
        />
      ) : (
        <ForumList
          forums={detailSelection.suggestedForums}
          getCurrentRoleLabel={filters.getCurrentRoleLabel}
          handleOpenForumDetail={detailSelection.handleOpenForumDetail}
          handleOpenProfile={navigation.handleOpenProfile}
        />
      )}
    </div>
  );
}
