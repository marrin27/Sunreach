import postConfig, { buildPostFeedItem } from "./post.config";
import FeedItemCard from "../feedCard/FeedItemCard";

export default function PostCard({ post, onSelect, ...props }) {
  const mappedPost = buildPostFeedItem(post);

  return (
    <FeedItemCard
      item={post}
      feedItem={mappedPost}
      config={postConfig}
      onSelect={onSelect}
      {...props}
    />
  );
}
