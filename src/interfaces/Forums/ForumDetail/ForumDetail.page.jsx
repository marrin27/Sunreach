import styles from "./ForumDetail.module.css";
import { FEED_ITEM_TYPE, FeedItemList, OpinionDetailPanel } from "../../../components/feeds";
import { FORUM_DETAIL_TABS } from "./feature-data";
import { reportForumContent } from "../../../features/forums/repositories";
import { formatNumber } from "../../../utils/numbers";
import { useForumProfileAction } from "../contexts/ForumProfileContext";
import { useForumDetailContext } from "../contexts/ForumDetailContext";
import { OpinionProfileProvider } from "@/components/feeds/profileActions/OpinionProfileContext";
import {
  ForumDetailCommunicationList,
  ForumDetailHeader,
  ForumDetailInfoPanel,
  ForumDetailItemPanel,
  ForumDetailMembersPanel,
  ForumDetailTabs,
} from "./parts";
import { useForumDetailController } from "./hooks";
import { useI18n } from "../../../contexts/I18nContext";

/**
 * Forum detail interface.
 *
 * Handles tabbed forum content, embedded opinion detail, grouped communication
 * drill-down, member moderation menus, and feed contracts provided by the parent
 * Forums controller context.
 *
 * @param {Object} props - Detail props.
 * @param {Object|null} props.forum - Active forum entity.
 * @returns {import("react").ReactElement|null} Forum detail surface.
 */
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
    // Opinion detail takes over the forum main column but keeps profile opening
    // scoped to ForumProfileContext.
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
    // Communications are grouped opinion collections. Opening one shows a
    // temporary item panel rather than changing the forum tab route.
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
          // Forum opinion groups flatten into the generic feed renderer; forum
          // moderation/report actions are added through feed props.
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
          // News uses the same feed adapter route context as opinions, but report
          // payloads use the forum-specific content type expected by the mock repo.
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
