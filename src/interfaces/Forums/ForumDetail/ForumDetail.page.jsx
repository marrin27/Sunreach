import styles from "./ForumDetail.module.css";
import { POST_ITEM_TYPE, PostItemList } from "@/components/posts";
import { FORUM_DETAIL_TABS } from "./feature-data";
import { canWriteForums, reportForumContent } from "@/features/forums/repositories";
import { useForumProfileAction } from "../contexts/ForumProfileContext";
import { useForumDetailContext } from "../contexts/ForumDetailContext";
import { PostProfileProvider } from "@/components/posts/contexts";
import {
  ForumDetailCommunicationList,
  ForumDetailHeader,
  ForumDetailInfoPanel,
  ForumDetailMembersPanel,
  ForumDetailTabs,
  ForumDetailOpinionOverlay,
  ForumDetailCommunicationOverlay,
} from "./parts";
import { useForumDetailController } from "./hooks";
import { useCallback } from "react";

/**
 * Forum detail interface.
 *
 * Handles tabbed forum content, embedded opinion detail, grouped communication
 * drill-down, member moderation menus, and post contracts provided by the parent
 * Forums controller context.
 *
 * @param {Object} props - Detail props.
 * @param {Object|null} props.forum - Active forum entity.
 * @returns {import("react").ReactElement|null} Forum detail surface.
 */
export default function ForumDetailView({
  forum,
}) {
  const {
    opinionItems = [],
    newsItems = [],
    isLoadingPosts = false,
    newsLoadMore = null,
    opinionLoadMore = null,
    communicationItems = [],
    currentUserForumRole = null,
    onBack,
    selectedOpinionId,
    selectedNewsId,
    opinionPostBehaviorContract,
    onCloseOpinionDetail,
    newsPostBehaviorContract,
    onCloseNewsDetail,
    visibilityRootRef,
    onToggleMembership,
    onRequestForumCommunication,
    onRequestEditForum,
    onShowFeedback,
    onUpdateMemberRole,
    onTransferAdmin,
    onModerateMember,
    onTabRouteChange,
    onActiveTabChange,
    initialActiveTab = "opinions",
  } = useForumDetailContext();

  const resolvedOpenProfile = useForumProfileAction();

  const {
    activeTab,
    handleTabChange,
    setSelectedCommunicationItemId,
    notificationsEnabled,
    setNotificationsEnabled,
    selectedCommunicationItem,
    selectedOpinion,
    isCurrentUserMember,
    currentMemberRole,
    canModerateForum,
    memberSections,
    forumMenuItems,
    getMemberMenuItems,
    newsNews,
  } = useForumDetailController({
    forum,
    initialActiveTab,
    opinionItems,
    newsItems,
    communicationItems,
    currentUserForumRole,
    selectedOpinionId,
    selectedNewsId,
    onCloseOpinionDetail,
    onCloseNewsDetail,
    onShowFeedback,
    onRequestForumCommunication,
    onRequestEditForum,
    onUpdateMemberRole,
    onTransferAdmin,
    onModerateMember,
    onTabRouteChange,
    onActiveTabChange,
  });

  const handleToggleNotifications = useCallback(
    () => setNotificationsEnabled((current) => !current),
    [setNotificationsEnabled]
  );

  const handleCloseCommunication = useCallback(
    () => setSelectedCommunicationItemId(null),
    [setSelectedCommunicationItemId]
  );

  const handleReportOpinion = useCallback(
    (opinion) => reportForumContent({ forumId: forum?.id, contentId: opinion.id, contentType: "opinion" }),
    [forum?.id]
  );

  const handleReportNews = useCallback(
    (news) => reportForumContent({ forumId: forum?.id, contentId: news.id, contentType: "noticia" }),
    [forum?.id]
  );

  const getMemberMenuItemsForMember = useCallback(
    (member) => getMemberMenuItems(member, resolvedOpenProfile),
    [getMemberMenuItems, resolvedOpenProfile]
  );

  if (selectedOpinion) {
    // Opinion detail takes over the forum main column but keeps profile opening
    // scoped to ForumProfileContext.
    return (
      <ForumDetailOpinionOverlay
        opinion={selectedOpinion}
        onCloseOpinionDetail={onCloseOpinionDetail}
        visibilityRootRef={visibilityRootRef}
      />
    );
  }



  if (selectedCommunicationItem) {
    // Communications are grouped opinion collections. Opening one shows a
    // temporary item panel rather than changing the forum tab route.
    return (
      <ForumDetailCommunicationOverlay
        forum={forum}
        communicationItem={selectedCommunicationItem}
        onBack={handleCloseCommunication}
        opinionPostBehaviorContract={opinionPostBehaviorContract}
        canModerateForum={canModerateForum}
        setSelectedCommunicationItemId={setSelectedCommunicationItemId}
      />
    );
  }

  if (!forum) {
    return null;
  }

  return (
    <div className={styles.detailScroll}>
      <ForumDetailHeader title={forum.title} onBack={onBack} />
      <div className={styles.detailBanner}>
        <img src={forum.bannerUrl} alt={forum.bannerAlt ?? ""} loading="lazy" />
      </div>
      <div className={styles.detailBody}>
        <ForumDetailInfoPanel
          forum={forum}
          currentMemberRole={currentMemberRole}
          isCurrentUserMember={isCurrentUserMember}
          notificationsEnabled={notificationsEnabled}
          onToggleNotifications={handleToggleNotifications}
          onToggleMembership={onToggleMembership}
          onOpenProfile={resolvedOpenProfile}
          forumMenuItems={forumMenuItems}
        />
      </div>

      <ForumDetailTabs
        tabs={FORUM_DETAIL_TABS}
        activeTab={activeTab}
        onTabChange={handleTabChange}
      />

      <div className={styles.detailPanel}>
        {activeTab === "opinions" ? (
          // Forum opinion groups flatten into the generic post renderer; forum
          // moderation/report actions are added through post props.
          <PostProfileProvider onOpenProfile={resolvedOpenProfile}>
            <PostItemList
              type={POST_ITEM_TYPE.opinion}
              items={opinionItems}
              isLoading={isLoadingPosts}
              loadMore={opinionLoadMore}
              postBehaviorContract={{
                ...opinionPostBehaviorContract,
                onOpenProfile: resolvedOpenProfile,
              }}
              onReportToForum={canWriteForums() ? handleReportOpinion : undefined}
              canModerateForumContent={canModerateForum}
            />
          </PostProfileProvider>
        ) : activeTab === "news" ? (
          // News uses the same post adapter route context as opinions, but report
          // payloads use the forum-specific content type expected by the mock repo.
          <PostItemList
            type={POST_ITEM_TYPE.news}
            items={newsNews}
            isLoading={isLoadingPosts}
            loadMore={newsLoadMore}
            postBehaviorContract={{
              ...newsPostBehaviorContract,
              onOpenProfile: resolvedOpenProfile,
            }}
            onReportToForum={canWriteForums() ? handleReportNews : undefined}
            canModerateForumContent={canModerateForum}
          />
        ) : activeTab === "communications" ? (
          <ForumDetailCommunicationList
            items={communicationItems}
            onSelectItem={setSelectedCommunicationItemId}
          />
        ) : (
          <ForumDetailMembersPanel
            forumId={forum.id}
            sections={memberSections}
            onOpenProfile={resolvedOpenProfile}
            getMemberMenuItems={getMemberMenuItemsForMember}
          />
        )}
      </div>
    </div>
  );
}
