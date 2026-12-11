import { POST_ITEM_TYPE, PostItemList } from "@/components/posts";
import { PostProfileProvider } from "@/components/posts/contexts/PostProfileContext";
import { ForumDetailItemPanel } from "../ForumDetailItemPanel/ForumDetailItemPanel";
import { canWriteForums, reportForumContent } from "@/features/forums/repositories";
import { formatNumber } from "@/utils/numbers";
import { useI18n } from "@/i18n/I18nContext";
import { useForumProfileAction } from "../../../contexts/ForumProfileContext";

/**
 * Communication group detail overlay for ForumDetail.
 */
export default function ForumDetailCommunicationOverlay({
  forum,
  communicationItem,
  onBack,
  opinionPostBehaviorContract,
  canModerateForum,
  setSelectedCommunicationItemId,
}) {
  const { t } = useI18n();
  const resolvedOpenProfile = useForumProfileAction();

  return (
    <ForumDetailItemPanel
      title={communicationItem.title}
      countLabel={t(
        "forums.communicationCount",
        { count: formatNumber(communicationItem.opinionCount) },
        "{{count}} comunicaciones"
      )}
      ariaLabel={t(
        "forums.groupedCommunications",
        { title: communicationItem.title },
        "Comunicaciones agrupadas: {{title}}"
      )}
      backLabel={t("forums.backToCommunications", {}, "Volver a comunicaciones")}
      onBack={onBack ?? (() => setSelectedCommunicationItemId?.(null))}
    >
      <PostProfileProvider onOpenProfile={resolvedOpenProfile}>
        <PostItemList
          type={POST_ITEM_TYPE.opinion}
          items={communicationItem.opinions}
          postBehaviorContract={{
            ...opinionPostBehaviorContract,
            onOpenProfile: resolvedOpenProfile,
          }}
          onReportToForum={
            canWriteForums()
              ? (opinion) => reportForumContent({ forumId: forum.id, contentId: opinion.id, contentType: "opinion" })
              : undefined
          }
          canModerateForumContent={canModerateForum}
        />
      </PostProfileProvider>
    </ForumDetailItemPanel>
  );
}
