import { PostDetailPanel } from "../../../../components/feeds";
import ContextNoticeBar from "../../../../components/uiUtils/ContextNoticeBar";
import { LIMITS } from "../../../../shared/config/constants";
import { ForumDetailProvider } from "../../../../shared/contexts/ForumDetailContext";
import ForumDetailView from "../../ForumDetail";
import { ForosHomeTab } from "../ForosHomeTab";
import { ForosMyForumsTab } from "../ForosMyForumsTab";
import { ForosSuggestedTab } from "../ForosSuggestedTab";
import { ForosTopControls } from "../ForosTopControls";
import { ForumList } from "../ForumList";
import styles from "./ForosMainContent.module.css";

export default function ForosMainContent({ detailSelection, filters, forosMainTabs, forosTopicFilters, navigation, refs }) {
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
      <ForosTopControls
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
        <ForosHomeTab
          activeForumFeed={filters.activeForumFeed}
          activeForumFeedId={filters.activeForumFeedId}
          feedForumItems={filters.feedForumItems}
          handleSelectTab={filters.handleSelectTab}
          homeFeedPosts={detailSelection.homeFeedPosts}
          setActiveForumFeedId={filters.setActiveForumFeedId}
        />
      ) : filters.activeTab === "mis-foros" ? (
        <ForosMyForumsTab
          forums={detailSelection.forosHomeForums}
          getCurrentRoleLabel={filters.getCurrentRoleLabel}
          handleOpenForumDetail={detailSelection.handleOpenForumDetail}
          handleOpenProfile={navigation.handleOpenProfile}
        />
      ) : (
        <ForosSuggestedTab
          forums={detailSelection.suggestedForums}
          getCurrentRoleLabel={filters.getCurrentRoleLabel}
          handleOpenForumDetail={detailSelection.handleOpenForumDetail}
          handleOpenProfile={navigation.handleOpenProfile}
        />
      )}
    </div>
  );
}
