import { useOpinionProfileAction } from "../../../../shared/contexts/OpinionProfileContext";
import { NewsProfileProvider } from "../../../../shared/contexts/NewsProfileContext";
import { buildOpinionFeedItem, useOpinionCardConfig } from "../opinion.config";
import FeedItemCard from "../../feedCard/FeedItemCard";

export default function OpinionCard({ opinion, onOpenProfile, ...props }) {
  const contextOpenProfile = useOpinionProfileAction();
  const resolvedOpenProfile = onOpenProfile ?? contextOpenProfile;
  const feedItem = buildOpinionFeedItem(opinion);
  const config = useOpinionCardConfig(opinion);
  const cardProps = { ...props };
  delete cardProps.onSelect;
  delete cardProps.onOpenDiscussion;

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
        {...cardProps}
      />
    </NewsProfileProvider>
  );
}
