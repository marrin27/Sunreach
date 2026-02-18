import { PostDetailPanel } from "../PostDetailPanel";
import { OpinionDetailPanel } from "../OpinionDetailPanel";
import { FEED_ITEM_TYPE } from "../FeedItemCard";

export default function FeedItemDetailPanel({
  type = FEED_ITEM_TYPE.post,
  item,
  ...props
}) {
  if (!item) {
    return null;
  }

  if (type === FEED_ITEM_TYPE.opinion) {
    return <OpinionDetailPanel opinion={item} {...props} />;
  }

  return <PostDetailPanel post={item} {...props} />;
}
