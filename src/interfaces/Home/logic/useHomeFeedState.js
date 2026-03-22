import { useEffect, useMemo, useState } from "react";

import { LIMITS } from "../../../shared/constants/constants";
import { FOLLOWING_PROFILES } from "../../../shared/repositories/followingRepository";
import { normalizeProfileHandle } from "../../../shared/repositories/profile/normalizers";
import {
  buildFollowingProfileIndex,
  buildSubscriptions,
  decoratePost,
  filterTimelinePosts,
  listPosts,
} from "../feature-data";

export default function useHomeFeedState({ shouldRenderFullLayout }) {
  const [postCollection, setPostCollection] = useState([]);
  const [isLoadingPosts, setIsLoadingPosts] = useState(true);
  const [postsError, setPostsError] = useState(null);
  const [timeReference, setTimeReference] = useState(() => Date.now());
  const [activeSubscriptionId, setActiveSubscriptionId] = useState(null);

  const posts = useMemo(
    () => postCollection.map((post) => decoratePost(post, timeReference)),
    [postCollection, timeReference]
  );

  const followingProfileIndex = useMemo(
    () => buildFollowingProfileIndex(FOLLOWING_PROFILES),
    []
  );

  const subscriptions = useMemo(
    () =>
      buildSubscriptions(
        postCollection,
        followingProfileIndex,
        normalizeProfileHandle
      ),
    [postCollection, followingProfileIndex]
  );

  const activeSubscription = useMemo(
    () => subscriptions.find((item) => item.id === activeSubscriptionId) ?? null,
    [subscriptions, activeSubscriptionId]
  );

  const timelinePosts = useMemo(
    () => filterTimelinePosts(posts, activeSubscriptionId),
    [posts, activeSubscriptionId]
  );

  useEffect(() => {
    if (!shouldRenderFullLayout) {
      return undefined;
    }

    let isActive = true;

    const loadPosts = async () => {
      setIsLoadingPosts(true);
      setPostsError(null);

      try {
        const data = await listPosts();
        if (!isActive) {
          return;
        }

        setPostCollection(data.slice(0, LIMITS.postFeedMaxPosts));
        setTimeReference(Date.now());
      } catch (error) {
        if (!isActive) {
          return;
        }

        console.error("Error al cargar las noticias", error);
        setPostsError("No se pudieron cargar las noticias. Inténtalo de nuevo más tarde.");
      } finally {
        if (isActive) {
          setIsLoadingPosts(false);
        }
      }
    };

    loadPosts();

    return () => {
      isActive = false;
    };
  }, [shouldRenderFullLayout]);

  const appendPublishedPost = (createdPost) => {
    if (!createdPost?.id) {
      return;
    }

    setPostCollection((previous) => [createdPost, ...previous]);
    setTimeReference(Date.now());
  };

  const updatePostInCollection = (updatedPost) => {
    if (!updatedPost?.id) {
      return;
    }

    setPostCollection((previous) =>
      previous.map((entry) => (entry.id === updatedPost.id ? updatedPost : entry))
    );
    setTimeReference(Date.now());
  };

  return {
    isLoadingPosts,
    postsError,
    posts,
    subscriptions,
    activeSubscription,
    activeSubscriptionId,
    timelinePosts,
    setActiveSubscriptionId,
    appendPublishedPost,
    updatePostInCollection,
  };
}
