import { useOpinionProfileAction } from "../../../../shared/contexts/OpinionProfileContext";
import { PostProfileProvider } from "../../../../shared/contexts/PostProfileContext";
import { adaptOpinionToFeedItem } from "../../adapters/adaptOpinionToFeedItem";
import { useOpinionCardConfig } from "../../config/opinion.config";
import FeedItemCard from "../../feedCard/FeedItemCard";

export default function OpinionCard({ opinion, onOpenProfile, ...props }) {
  const contextOpenProfile = useOpinionProfileAction();
  const resolvedOpenProfile = onOpenProfile ?? contextOpenProfile;
  const feedItem = adaptOpinionToFeedItem(opinion);
  const config = useOpinionCardConfig(opinion);

  if (!opinion) {
    return null;
  }

  return (
    <PostProfileProvider onOpenProfile={resolvedOpenProfile}>
      <FeedItemCard
        item={opinion}
        feedItem={feedItem}
        config={config}
        onOpenProfile={resolvedOpenProfile}
        {...props}
      />
    </PostProfileProvider>
  );
}
