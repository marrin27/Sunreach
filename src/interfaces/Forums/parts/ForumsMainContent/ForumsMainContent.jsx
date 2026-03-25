import { PostDetailPanel } from "../../../../components/feeds";
import ContextNoticeBar from "../../../../components/uiUtils/ContextNoticeBar";
import { LIMITS } from "../../../../shared/constants/constants";
import { ForumDetailProvider } from "../../contexts/ForumDetailContext";
import ForumDetailView from "../../ForumDetail";
import { ForumsHomeTab } from "../ForumsHomeTab";
import { ForumsTopControls } from "../ForumsTopControls";
import { ForumList } from "../ForumList";
import styles from "./ForumsMainContent.module.css";

export default function ForumsMainContent({ detailSelection, filters, forosMainTabs, forosTopicFilters, navigation, refs }) {
  if (detailSelection.activeForum) {
    return (
      <ForumDetailProvider value={detailSelection.forumDetailContextValue}>
        <ForumDetailView forum={detailSelection.activeForum} />
      </ForumDetailProvider>
    );
  }

  if (detailSelection.selectedHomePost) {
    return (
      <PostDetailPanel
        post={detailSelection.selectedHomePost}
        backButtonAriaLabel="Volver al inicio de foros"
        onBack={detailSelection.handleCloseHomeFeedPostDetail}
        visibilityRootRef={refs.scrollContainerRef}
        initialConversationMode={detailSelection.postDetailConversationMode}
        autoFocusComposer={detailSelection.postDetailConversationMode === "discursion"}
      />
    );
  }

  return (
    <div className={styles.mainContent}>
      <ForumsTopControls
        activeTab={filters.activeTab}
        activeTopicFilter={filters.activeTopicFilter}
        forosMainTabs={forosMainTabs}
        forosTopicFilters={forosTopicFilters}
        handleOpenCreateForumModal={detailSelection.handleOpenCreateForumModal}
        handleSearchSubmit={filters.handleSearchSubmit}
        handleSelectTab={filters.handleSelectTab}
        searchValue={filters.searchValue}
        setActiveTopicFilter={filters.setActiveTopicFilter}
        setSearchValue={filters.setSearchValue}
        searchMaxLength={LIMITS.searchMaxLength}
      />

      {filters.forumLimitNotice ? (
        <ContextNoticeBar
          text={filters.forumLimitNotice}
          actionLabel="Cerrar"
          actionAriaLabel="Cerrar aviso"
          onAction={filters.clearForumLimitNotice}
        />
      ) : null}

      {filters.submittedSearchQuery ? (
        <ForumList
          forums={detailSelection.searchedForums}
          showRoleChip={filters.activeTab !== "sugeridos"}
          getCurrentRoleLabel={filters.getCurrentRoleLabel}
          handleOpenForumDetail={detailSelection.handleOpenForumDetail}
          handleOpenProfile={navigation.handleOpenProfile}
        />
      ) : filters.activeTab === "inicio" ? (
        <ForumsHomeTab
          activeForumFeed={filters.activeForumFeed}
          activeForumFeedId={filters.activeForumFeedId}
          feedForumItems={filters.feedForumItems}
          handleSelectTab={filters.handleSelectTab}
          homeFeedPosts={detailSelection.homeFeedPosts}
          setActiveForumFeedId={filters.setActiveForumFeedId}
        />
      ) : filters.activeTab === "mis-foros" ? (
        <ForumList
          forums={detailSelection.forosHomeForums}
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
