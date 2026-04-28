import ForumHomeFeedSection from "../../../../components/feeds/forumHome/ForumHomeFeedSection";
import { useI18n } from "../../../../shared/contexts/I18nContext";

export default function ForumsHomeTab({
  activeForumFeed,
  activeForumFeedId,
  feedForumItems,
  handleSelectTab,
  homeFeedNews,
  setActiveForumFeedId,
  onOpenProfile,
}) {
  const { t } = useI18n();
  return (
    <ForumHomeFeedSection
      activeForumFeed={activeForumFeed}
      activeForumFeedId={activeForumFeedId}
      feedForumItems={feedForumItems}
      setActiveForumFeedId={setActiveForumFeedId}
      handleSelectForumsTab={handleSelectTab}
      homeFeedNews={homeFeedNews}
      emptyMessage={t("forums.emptyHomeNews", {}, "Aún no hay noticias en tus foros.")}
      onOpenProfile={onOpenProfile}
    />
  );
}
