import PostCard from "../types/post/PostCard";
import OpinionCard from "../types/opinion/OpinionCard";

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

  return <PostCard post={item} {...props} />;
}

export { ITEM_TYPE as FEED_ITEM_TYPE };
