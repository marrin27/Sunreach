import { useOpinionProfileAction } from "../../../../contexts/OpinionProfileContext";
import { NewsProfileProvider } from "../../../../contexts/NewsProfileContext";
import { buildOpinionFeedItem, useOpinionCardConfig } from "../opinionFeedAdapter";
import FeedItemCard from "../../feedCard/FeedItemCard";

export default function OpinionCard({ opinion, onOpenProfile, ...props }) {
  const contextOpenProfile = useOpinionProfileAction();
  const resolvedOpenProfile = onOpenProfile ?? contextOpenProfile;
  const feedItem = buildOpinionFeedItem(opinion);
  const config = useOpinionCardConfig(opinion);

  if (!opinion) {
    return null;
  }

  return (
    <NewsProfileProvider onOpenProfile={resolvedOpenProfile}>
      <FeedItemCard
        item={opinion}
        feedItem={feedItem}
        config={config}
        onOpenProfile={resolvedOpenProfile}
        {...props}
      />
    </NewsProfileProvider>
  );
}
