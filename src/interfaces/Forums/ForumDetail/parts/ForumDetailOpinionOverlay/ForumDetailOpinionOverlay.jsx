import { OpinionDetailPanel } from "@/components/posts";
import { PostProfileProvider } from "@/components/posts/contexts/PostProfileContext";
import { useForumProfileAction } from "../../../contexts/ForumProfileContext";

/**
 * Opinion detail overlay for ForumDetail.
 */
export default function ForumDetailOpinionOverlay({
  opinion,
  onCloseOpinionDetail,
  visibilityRootRef,
}) {
  const resolvedOpenProfile = useForumProfileAction();

  return (
    <PostProfileProvider onOpenProfile={resolvedOpenProfile}>
      <OpinionDetailPanel
        opinion={opinion}
        onBack={onCloseOpinionDetail}
        visibilityRootRef={visibilityRootRef}
      />
    </PostProfileProvider>
  );
}
