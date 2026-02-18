import { Post } from "../Post";
import { OpinionCard } from "../OpinionCard";

const ITEM_TYPE = {
  post: "post",
  opinion: "opinion",
};

export default function FeedItemCard({ type = ITEM_TYPE.post, item, ...props }) {
  if (!item) {
    return null;
  }

  if (type === ITEM_TYPE.opinion) {
    return <OpinionCard opinion={item} {...props} />;
  }

  return <Post post={item} {...props} />;
}

export { ITEM_TYPE as FEED_ITEM_TYPE };
