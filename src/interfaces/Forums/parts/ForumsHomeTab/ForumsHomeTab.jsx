import ForumHomePostSection from "@/components/posts/forumHome/ForumHomePostSection";

/**
 * Renders the Forums home post tab.
 *
 * This is a thin adapter around the shared forum-home post component, keeping
 * Forums-specific labels and handlers at the interface boundary.
 *
 * @param {Object} props - Home tab props.
 * @returns {import("react").ReactElement} Forums home tab content.
 */
export default function ForumsHomeTab({
  activeForumPost,
  activeForumPostId,
  postBehaviorContract,
  postForumItems,
  handleSelectTab,
  homePostNews,
  isLoading = false,
  setActiveForumPostId,
  onOpenProfile,
  emptyMessage,
  emptyDescription,
  emptyIcon,
  emptyIconLabel,
  emptyActionLabel,
  onEmptyAction,
}) {
  return (
    <ForumHomePostSection
      activeForumPost={activeForumPost}
      activeForumPostId={activeForumPostId}
      postBehaviorContract={postBehaviorContract}
      postForumItems={postForumItems}
      setActiveForumPostId={setActiveForumPostId}
      handleSelectForumsTab={handleSelectTab}
      homePostNews={homePostNews}
      isLoading={isLoading}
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
