import ForumHomeFeedSection from "../../../../components/feeds/forumHome";

export default function ForumsHomeTab({
  activeForumFeed,
  activeForumFeedId,
  feedForumItems,
  handleSelectTab,
  homeFeedNews,
  setActiveForumFeedId,
  onOpenProfile,
}) {
  return (
    <ForumHomeFeedSection
      activeForumFeed={activeForumFeed}
      activeForumFeedId={activeForumFeedId}
      feedForumItems={feedForumItems}
      setActiveForumFeedId={setActiveForumFeedId}
      handleSelectForumsTab={handleSelectTab}
      homeFeedNews={homeFeedNews}
      emptyMessage="Aún no hay noticias en tus foros."
      onOpenProfile={onOpenProfile}
    />
  );
}
