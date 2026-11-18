import { useEffect, useMemo, useState } from "react";

import { isMockApiMode } from "@/api/httpClient";
import {
  listForumHomePosts,
  listForumPosts,
  listJoinedForums,
} from "@/features/forums/repositories";

const FORUMS_DOMAIN = "forums";

/**
 * Loads Forums data from the backend when real API mode is enabled.
 *
 * Mock mode keeps the synchronous repository selectors untouched: this hook
 * reports empty state and `isRealMode` false so callers keep their existing
 * code path.
 *
 * @param {Object} config
 * @param {string|null} config.activeForumId - Forum currently opened, if any.
 * @returns {Object} Forums, forum posts, opinions and loading/error state.
 */
export default function useForumsRepositoryData({ activeForumId } = {}) {
  const isRealMode = !isMockApiMode(FORUMS_DOMAIN);
  const [forums, setForums] = useState([]);
  const [forumsError, setForumsError] = useState(null);
  const [isLoadingForums, setIsLoadingForums] = useState(isRealMode);

  const [forumPosts, setForumPosts] = useState([]);
  const [forumOpinions, setForumOpinions] = useState([]);
  const [forumPostsError, setForumPostsError] = useState(null);
  const [isLoadingForumPosts, setIsLoadingForumPosts] = useState(false);

  const [homePosts, setHomePosts] = useState([]);
  const [homePostsError, setHomePostsError] = useState(null);
  const [isLoadingHomePosts, setIsLoadingHomePosts] = useState(isRealMode);

  // Routes expose forum slugs, while `GET /forums/{forumId}/posts` expects the
  // backend id. Resolve the slug as soon as the forum list is available.
  const resolvedForumId = useMemo(() => {
    const match = forums.find(
      (forum) =>
        forum.id === activeForumId || forum.routeId === activeForumId
    );

    return match?.id ?? null;
  }, [activeForumId, forums]);

  useEffect(() => {
    if (!isRealMode) {
      return undefined;
    }

    let isActive = true;
    setIsLoadingForums(true);

    listJoinedForums()
      .then((nextForums) => {
        if (isActive) {
          setForums(nextForums);
        }
      })
      .catch((error) => {
        if (isActive) {
          setForumsError(error ?? new Error("Unable to load forums"));
        }
      })
      .finally(() => {
        if (isActive) {
          setIsLoadingForums(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, [isRealMode]);

  useEffect(() => {
    if (!isRealMode) {
      return undefined;
    }

    let isActive = true;
    setIsLoadingHomePosts(true);

    listForumHomePosts()
      .then((page) => {
        if (isActive) {
          setHomePosts(page.items);
        }
      })
      .catch((error) => {
        if (isActive) {
          setHomePostsError(error ?? new Error("Unable to load forum posts"));
        }
      })
      .finally(() => {
        if (isActive) {
          setIsLoadingHomePosts(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, [isRealMode]);

  useEffect(() => {
    if (!isRealMode || !resolvedForumId) {
      setForumPosts([]);
      setForumOpinions([]);
      setForumPostsError(null);
      setIsLoadingForumPosts(false);
      return undefined;
    }

    let isActive = true;
    setIsLoadingForumPosts(true);

    Promise.all([
      listForumPosts(resolvedForumId, { types: ["news"] }),
      listForumPosts(resolvedForumId, { types: ["opinion"] }),
    ])
      .then(([newsPage, opinionPage]) => {
        if (!isActive) {
          return;
        }

        setForumPosts(newsPage.items);
        setForumOpinions(opinionPage.items);
      })
      .catch((error) => {
        if (isActive) {
          setForumPostsError(error ?? new Error("Unable to load forum posts"));
        }
      })
      .finally(() => {
        if (isActive) {
          setIsLoadingForumPosts(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, [resolvedForumId, isRealMode]);

  return {
    isRealMode,
    forums,
    forumsError,
    isLoadingForums,
    forumPosts,
    forumOpinions,
    forumPostsError,
    isLoadingForumPosts,
    homePosts,
    homePostsError,
    isLoadingHomePosts,
  };
}