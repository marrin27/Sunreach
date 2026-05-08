import { useOpinionProfileAction } from "@/components/feeds/profileActions/OpinionProfileContext";
import { NewsProfileProvider } from "@/components/feeds/profileActions/NewsProfileContext";
import { buildOpinionFeedItem, useOpinionCardConfig } from "../opinionFeedAdapter";
import FeedItemCard from "../../feedCard/FeedItemCard";

/**
 * Renders an opinion through the shared feed card renderer.
 *
 * The wrapper adapts opinion data to the generic feed-card contract and bridges
 * opinion profile navigation into the news-profile provider expected by shared
 * feed card parts.
 *
 * @param {object} props
 * @param {object|null} props.opinion Domain opinion entity.
 * @param {Function} props.onOpenProfile Optional profile open callback.
 * @returns {import("react").ReactElement|null} Opinion feed card.
 */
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
