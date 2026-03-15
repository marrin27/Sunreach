import styles from "./ForumDetail.module.css";
import { FEED_ITEM_TYPE, FeedItemList, OpinionDetailPanel, PostDetailPanel } from "../../../components/feeds";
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
  ForumDetailNewsList,
  ForumDetailOpinionList,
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
    setSelectedNewsPostId,
    setSelectedOpinionItemId,
    setSelectedCommunicationItemId,
    notificationsEnabled,
    setNotificationsEnabled,
    selectedOpinionItem,
    selectedCommunicationItem,
    selectedOpinion,
    selectedNews,
    selectedNewsPost,
    isCurrentUserMember,
    currentMemberRole,
    canModerateForum,
    memberSections,
    forumMenuItems,
    getMemberMenuItems,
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

  if (selectedNewsPost && selectedNews) {
    return (
      <PostProfileProvider onOpenProfile={resolvedOpenProfile}>
        <PostDetailPanel
          title={selectedNews.title}
          post={selectedNewsPost}
          onBack={() => setSelectedNewsPostId(null)}
          visibilityRootRef={visibilityRootRef}
        />
      </PostProfileProvider>
    );
  }

  if (selectedNews) {
    return (
      <ForumDetailItemPanel
        title={selectedNews.title}
        countLabel={`${formatNumber(selectedNews.postCount)} noticias`}
        ariaLabel={`Noticias agrupadas: ${selectedNews.title}`}
        backLabel="Volver a noticias"
        onBack={() => onCloseNewsDetail?.()}
      >
        {selectedNews.forumOnly && !isCurrentUserMember ? (
          <p className={styles.accessNotice}>Solo miembros del foro pueden interactuar.</p>
        ) : (
          <FeedItemList
            type={FEED_ITEM_TYPE.post}
            items={selectedNews.posts}
            onSelect={(post) => setSelectedNewsPostId(post.id)}
            onReportToForum={(post) =>
              reportForumContent({ forumId: forum.id, contentId: post.id, contentType: "noticia" })
            }
            canModerateForumContent={canModerateForum}
          />
        )}
      </ForumDetailItemPanel>
    );
  }

  if (selectedOpinionItem) {
    return (
      <ForumDetailItemPanel
        title={selectedOpinionItem.title}
        countLabel={`${formatNumber(selectedOpinionItem.opinionCount)} opiniones`}
        ariaLabel={`Opiniones agrupadas: ${selectedOpinionItem.title}`}
        backLabel="Volver a opiniones"
        onBack={() => setSelectedOpinionItemId(null)}
      >
        {selectedOpinionItem.forumOnly && !isCurrentUserMember ? (
          <p className={styles.accessNotice}>Solo miembros del foro pueden interactuar.</p>
        ) : (
          <OpinionProfileProvider onOpenProfile={resolvedOpenProfile}>
            <FeedItemList
              type={FEED_ITEM_TYPE.opinion}
              items={selectedOpinionItem.opinions}
              onSelect={onSelectOpinion}
              onReportToForum={(opinion) =>
                reportForumContent({ forumId: forum.id, contentId: opinion.id, contentType: "opinion" })
              }
              canModerateForumContent={canModerateForum}
            />
          </OpinionProfileProvider>
        )}
      </ForumDetailItemPanel>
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
          <ForumDetailOpinionList
            items={opinionItems}
            isCurrentUserMember={isCurrentUserMember}
            onSelectItem={setSelectedOpinionItemId}
          />
        ) : activeTab === "noticias" ? (
          <ForumDetailNewsList
            items={newsItems}
            isCurrentUserMember={isCurrentUserMember}
            onSelectItem={onSelectNews}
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
