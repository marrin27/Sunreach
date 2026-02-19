import { PostDetailPanel } from "../PostDetailPanel";
import { FEED_ITEM_TYPE } from "../FeedItemCard";
import { postDetailConfig } from "./feedItemDetailConfig";

export default function FeedItemDetailPanel({
  type = FEED_ITEM_TYPE.post,
  item,
  post,
  config,
  className = "",
  ...props
}) {
  const resolvedItem = item ?? post;
  if (!resolvedItem) return null;

  const fallbackConfig = type === FEED_ITEM_TYPE.post ? postDetailConfig : null;
  const resolvedConfig = config ?? fallbackConfig ?? {};
  const mappedPost =
    typeof resolvedConfig.mapItemToPost === "function"
      ? resolvedConfig.mapItemToPost(resolvedItem)
      : resolvedItem;
  const panelProps =
    typeof resolvedConfig.getPanelProps === "function"
      ? resolvedConfig.getPanelProps({ item: resolvedItem, props })
      : {};

  return (
    <PostDetailPanel
      {...props}
      {...panelProps}
      className={[className, panelProps.className].filter(Boolean).join(" ")}
      post={mappedPost}
    />
  );
}
