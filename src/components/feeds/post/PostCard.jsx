import { usePostInteraction } from "../../../../shared/contexts/PostInteractionContext";
import postConfig, { buildPostFeedItem } from "../../config/post.config";
import FeedItemCard from "../../feedCard/FeedItemCard";

export default function PostCard({ post, onSelect, ...props }) {
  const { openPostDetail } = usePostInteraction();
  const mappedPost = buildPostFeedItem(post);
  const resolvedOnSelect = onSelect ?? openPostDetail;

  return (
    <FeedItemCard
      item={post}
      feedItem={mappedPost}
      config={postConfig}
      onSelect={resolvedOnSelect}
      {...props}
    />
  );
}
