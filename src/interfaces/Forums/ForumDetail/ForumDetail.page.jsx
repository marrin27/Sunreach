import styles from "./ForumDetail.module.css";
import { FEED_ITEM_TYPE, FeedItemList, OpinionDetailPanel } from "../../../components/feeds";
import { FORUM_DETAIL_TABS } from "./feature-data";
import { reportForumContent } from "../../../features/forums/repositories/forum";
import { formatNumber } from "../../../shared/utils/numbers";
import { useForumProfileAction } from "../contexts/ForumProfileContext";
import { useForumDetailContext } from "../contexts/ForumDetailContext";
import { OpinionProfileProvider } from "../../../shared/contexts/OpinionProfileContext";
import {
  ForumDetailCommunicationList,
  ForumDetailHeader,
  ForumDetailInfoPanel,
  ForumDetailItemPanel,
  ForumDetailMembersPanel,
  ForumDetailTabs,
} from "./parts";
import { useForumDetailController } from "./forumDetailController";
import { useI18n } from "../../../shared/contexts/I18nContext";

export default function ForumDetailView({
  forum,
}) {
  const { t } = useI18n();
  const {
    opinionItems = [],
    newsItems = [],
    communicationItems = [],
    currentUserForumRole = null,
    onBack,
    selectedOpinionId,
    selectedNewsId,
    onSelectOpinion,
    opinionFeedBehaviorContract,
    onCloseOpinionDetail,
    onSelectNews,
    newsFeedBehaviorContract,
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
        countLabel={t("forums.communicationCount", { count: formatNumber(selectedCommunicationItem.opinionCount) }, "{{count}} comunicaciones")}
        ariaLabel={t("forums.groupedCommunications", { title: selectedCommunicationItem.title }, "Comunicaciones agrupadas: {{title}}")}
        backLabel={t("forums.backToCommunications", {}, "Volver a comunicaciones")}
        onBack={() => setSelectedCommunicationItemId(null)}
      >
        <OpinionProfileProvider onOpenProfile={resolvedOpenProfile}>
          <FeedItemList
            type={FEED_ITEM_TYPE.opinion}
            items={selectedCommunicationItem.opinions}
            feedBehaviorContract={{
              ...opinionFeedBehaviorContract,
              onOpenProfile: resolvedOpenProfile,
            }}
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
        {activeTab === "opinions" ? (
          <OpinionProfileProvider onOpenProfile={resolvedOpenProfile}>
            <FeedItemList
              type={FEED_ITEM_TYPE.opinion}
              items={opinionItems.flatMap((item) => item.opinions ?? [])}
              feedBehaviorContract={{
                ...opinionFeedBehaviorContract,
                onOpenProfile: resolvedOpenProfile,
              }}
              onReportToForum={(opinion) =>
                reportForumContent({ forumId: forum.id, contentId: opinion.id, contentType: "opinion" })
              }
              canModerateForumContent={canModerateForum}
            />
          </OpinionProfileProvider>
        ) : activeTab === "news" ? (
          <FeedItemList
            type={FEED_ITEM_TYPE.news}
            items={newsNews}
            feedBehaviorContract={{
              ...newsFeedBehaviorContract,
              onOpenProfile: resolvedOpenProfile,
            }}
            onReportToForum={(news) =>
              reportForumContent({ forumId: forum.id, contentId: news.id, contentType: "noticia" })
            }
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
            getMemberMenuItems={(member) => getMemberMenuItems(member, resolvedOpenProfile)}
          />
        )}
      </div>
    </div>
  );
}
