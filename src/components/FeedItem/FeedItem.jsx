import { Post } from "../Post";
import { OpinionCard } from "../OpinionCard";

export const FEED_ITEM_TYPE = {
  post: "post",
  opinion: "opinion",
};

export default function FeedItem({ type = FEED_ITEM_TYPE.post, item, ...props }) {
  if (!item) return null;

  if (type === FEED_ITEM_TYPE.opinion) {
    return <OpinionCard opinion={item} {...props} />;
  }

  return <Post post={item} {...props} />;
}
