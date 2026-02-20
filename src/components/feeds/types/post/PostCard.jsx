import { usePostInteraction } from "../../../../shared/contexts/PostInteractionContext";
import { adaptPostToFeedItem } from "../../adapters/adaptPostToFeedItem";
import postConfig from "../../config/post.config";
import FeedItemCard from "../../feedCard/FeedItemCard";

export default function PostCard({ post, onSelect, ...props }) {
  const { openPostDetail } = usePostInteraction();
  const mappedPost = adaptPostToFeedItem(post);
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
