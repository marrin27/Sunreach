import { useCallback, useMemo } from "react";
import { useClientLocation } from "@/application/routing/clientNavigation";

import { POST_ITEM_TYPE } from "@/components/posts";
import { usePostInteraction } from "@/components/posts/behavior/context/PostInteractionContext";
import { createNewsComment } from "../feature-data";
import PostRouteService from "@/application/navigation/bridges/post/postRouteService";
import { createHomePostBehaviorContract } from "../adapters/HomePostAdapter";

/**
 * Coordinates Home post-detail selection and route-aware media/detail behavior.
 *
 * The hook bridges Home timeline state with the post route service.
 * All detail opens navigate to the routed detail path; no local fallback state.
 *
 * @param {object} params
 * @param {Array<object>} params.news Current Home post entities.
 * @param {Function} params.rememberHomeState Home snapshot callback.
 * @param {{ current: number }} params.latestScrollTopRef Latest scroll ref.
 * @param {import("react").RefObject<HTMLElement>} params.scrollContainerRef
 * Scroll container ref.
 * @param {Function} params.updateNewsInCollection News update callback.
 * @returns {object} Behavior contract and detail handlers.
 */
export default function useHomeInteractions({
  news,
  rememberHomeState,
  latestScrollTopRef,
  scrollContainerRef,
  updateNewsInCollection,
}) {
  const { openPostDetail } = usePostInteraction();

  const homePostBehaviorContract = useMemo(
    () =>
      createHomePostBehaviorContract({
        entityType: "news",
        openPostDetail,
        rememberHomeState,
        updateNewsInCollection,
      }),
    [openPostDetail, rememberHomeState, updateNewsInCollection]
  );

  return {
    postItemType: POST_ITEM_TYPE.news,
    homePostBehaviorContract,
    createNewsComment,
  };
}