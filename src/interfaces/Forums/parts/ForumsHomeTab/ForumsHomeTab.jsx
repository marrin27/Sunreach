import ForumHomeFeedSection from "@/components/feeds/forumHome/ForumHomeFeedSection";

/**
 * Renders the Forums home feed tab.
 *
 * This is a thin adapter around the shared forum-home feed component, keeping
 * Forums-specific labels and handlers at the interface boundary.
 *
 * @param {Object} props - Home tab props.
 * @returns {import("react").ReactElement} Forums home tab content.
 */
export default function ForumsHomeTab({
  activeForumFeed,
  activeForumFeedId,
  feedBehaviorContract,
  feedForumItems,
  handleSelectTab,
  homeFeedNews,
  setActiveForumFeedId,
  onOpenProfile,
  emptyMessage,
  emptyDescription,
  emptyIcon,
  emptyIconLabel,
  emptyActionLabel,
  onEmptyAction,
}) {
  return (
    <ForumHomeFeedSection
      activeForumFeed={activeForumFeed}
      activeForumFeedId={activeForumFeedId}
      feedBehaviorContract={feedBehaviorContract}
      feedForumItems={feedForumItems}
      setActiveForumFeedId={setActiveForumFeedId}
      handleSelectForumsTab={handleSelectTab}
      homeFeedNews={homeFeedNews}
      emptyMessage={emptyMessage}
      emptyDescription={emptyDescription}
      emptyIcon={emptyIcon}
      emptyIconLabel={emptyIconLabel}
      emptyActionLabel={emptyActionLabel}
      onEmptyAction={onEmptyAction}
      onOpenProfile={onOpenProfile}
    />
  );
}
