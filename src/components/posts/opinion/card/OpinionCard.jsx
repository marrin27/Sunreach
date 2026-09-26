import { PostProfileProvider, usePostProfileAction } from "@/components/posts/shared/context/PostProfileContext";
import { buildOpinionPostItem, useOpinionCardConfig } from "../opinionPostAdapter";
import PostCard from "../../postCard/PostCard";

/**
 * Renders an opinion through the shared post card renderer.
 *
 * The wrapper adapts opinion data to the generic post-card contract and bridges
 * opinion profile navigation into the news-profile provider expected by shared
 * post card parts.
 *
 * @param {object} props
 * @param {object|null} props.opinion Domain opinion entity.
 * @param {Function} props.onOpenProfile Optional profile open callback.
 * @returns {import("react").ReactElement|null} Opinion post card.
 */
export default function OpinionCard({ opinion, onOpenProfile, ...props }) {
  const contextOpenProfile = usePostProfileAction();
  const resolvedOpenProfile = onOpenProfile ?? contextOpenProfile;
  const postItem = buildOpinionPostItem(opinion);
  const config = useOpinionCardConfig(opinion);

  if (!opinion) {
    return null;
  }

  return (
    <PostProfileProvider onOpenProfile={resolvedOpenProfile}>
      <PostCard
        item={opinion}
        postItem={postItem}
        config={config}
        onOpenProfile={resolvedOpenProfile}
        {...props}
      />
    </PostProfileProvider>
  );
}
