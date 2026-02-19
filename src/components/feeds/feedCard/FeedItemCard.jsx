import PostCard from "../types/post/PostCard";
import OpinionCard from "../types/opinion/OpinionCard";

const ITEM_TYPE = {
  post: "post",
  opinion: "opinion",
};

const CARD_COMPONENT_BY_TYPE = {
  [ITEM_TYPE.post]: PostCard,
  [ITEM_TYPE.opinion]: OpinionCard,
};

export default function FeedItemCard({ type = ITEM_TYPE.post, item, ...props }) {
  if (!item) {
    return null;
  }

  const CardComponent = CARD_COMPONENT_BY_TYPE[type] ?? PostCard;
  const itemPropName = type === ITEM_TYPE.opinion ? "opinion" : "post";

  return <CardComponent {...{ [itemPropName]: item }} {...props} />;
}

export { ITEM_TYPE as FEED_ITEM_TYPE };
