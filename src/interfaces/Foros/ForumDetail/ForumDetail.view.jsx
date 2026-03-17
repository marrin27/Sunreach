import styles from "./ForumDetail.module.css";
import { FEED_ITEM_TYPE, FeedItemList, OpinionDetailPanel } from "../../../components/feeds";
import { FORUM_DETAIL_TABS } from "./ForumDetail.data";
import { reportForumContent } from "../data";
import { formatNumber } from "../../../shared/utils/date";
import { useForumProfileAction } from "../../../shared/contexts/ForumProfileContext";
import { useForumDetailContext } from "../../../shared/contexts/ForumDetailContext";
import { PostProfileProvider } from "../../../shared/contexts/PostProfileContext";
import { OpinionProfileProvider } from "../../../shared/contexts/OpinionProfileContext";
import {
  ForumDetailCommunicationList,
  ForumDetailHeader,
  ForumDetailInfoPanel,
  ForumDetailItemPanel,
  ForumDetailMembersPanel,
  ForumDetailTabs,
} from "./parts";
import { useForumDetailController } from "./ForumDetail.logic";

export default function ForumDetailView({
  forum,
}) {
  const {
    opinionItems = [],
    newsItems = [],
    communicationItems = [],
    currentUserForumRole = null,
    onBack,
    selectedOpinionId,
    selectedNewsId,
    onSelectOpinion,
    onCloseOpinionDetail,
    onSelectNews,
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
    initialActiveTab = "opiniones",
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
    newsPosts,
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
  });

  if (selectedOpinion) {
    return (
      <OpinionProfileProvider onOpenProfile={resolvedOpenProfile}>
        <OpinionDetailPanel
          opinion={selectedOpinion}
          onBack={onCloseOpinionDetail}
          visibilityRootRef={visibilityRootRef}
        />
      </OpinionProfileProvider>
    );
  }



  if (selectedCommunicationItem) {
    return (
      <ForumDetailItemPanel
        title={selectedCommunicationItem.title}
        countLabel={`${formatNumber(selectedCommunicationItem.opinionCount)} comunicaciones`}
        ariaLabel={`Comunicaciones agrupadas: ${selectedCommunicationItem.title}`}
        backLabel="Volver a comunicaciones"
        onBack={() => setSelectedCommunicationItemId(null)}
      >
        <OpinionProfileProvider onOpenProfile={resolvedOpenProfile}>
          <FeedItemList
            type={FEED_ITEM_TYPE.opinion}
            items={selectedCommunicationItem.opinions}
            onSelect={onSelectOpinion}
            onReportToForum={(opinion) =>
              reportForumContent({ forumId: forum.id, contentId: opinion.id, contentType: "opinion" })
            }
            canModerateForumContent={canModerateForum}
          />
        </OpinionProfileProvider>
      </ForumDetailItemPanel>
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
          onToggleNotifications={() => setNotificationsEnabled((current) => !current)}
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
        {activeTab === "opiniones" ? (
          <OpinionProfileProvider onOpenProfile={resolvedOpenProfile}>
            <FeedItemList
              type={FEED_ITEM_TYPE.opinion}
              items={opinionItems.flatMap((item) => item.opinions ?? [])}
              onSelect={onSelectOpinion}
              onReportToForum={(opinion) =>
                reportForumContent({ forumId: forum.id, contentId: opinion.id, contentType: "opinion" })
              }
              canModerateForumContent={canModerateForum}
            />
          </OpinionProfileProvider>
        ) : activeTab === "noticias" ? (
          <FeedItemList
            type={FEED_ITEM_TYPE.post}
            items={newsPosts}
            onSelect={onSelectNews}
            onReportToForum={(post) =>
              reportForumContent({ forumId: forum.id, contentId: post.id, contentType: "noticia" })
            }
            canModerateForumContent={canModerateForum}
          />
        ) : activeTab === "comunicaciones" ? (
          <ForumDetailCommunicationList
            items={communicationItems}
            onSelectItem={setSelectedCommunicationItemId}
          />
        ) : (
          <ForumDetailMembersPanel
            forumId={forum.id}
            sections={memberSections}
            onOpenProfile={resolvedOpenProfile}
            getMemberMenuItems={(member) => getMemberMenuItems(member, resolvedOpenProfile)}
          />
        )}
      </div>
    </div>
  );
}
