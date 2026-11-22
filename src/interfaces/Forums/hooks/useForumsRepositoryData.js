import { useEffect, useMemo, useState } from "react";

import {
  fetchForumById,
  listDiscoverForums,
  listForumHomePosts,
  listForumPosts,
  listJoinedForums,
  searchForums,
} from "@/features/forums/repositories";

/**
 * Finds a forum by backend id or route slug.
 *
 * @param {Array<Object>} forums - Forum entities.
 * @param {string|null} forumIdOrSlug - Backend id or route slug.
 * @returns {Object|null} Matching forum or null.
 */
function findForum(forums, forumIdOrSlug) {
  if (!forumIdOrSlug) {
    return null;
  }

  return (
    forums.find((forum) => forum.id === forumIdOrSlug || forum.routeId === forumIdOrSlug) ?? null
  );
}

/**
 * Loads Forums data from the backend.
 *
 * Sources: `GET /forums` (joined forums), `GET /forums/discover` (suggested
 * forums), `GET /forums/{idOrSlug}` (the open forum, which also resolves direct
 * links to forums the user has not joined), `GET /forums/{id}/posts` and
 * `GET /posts?source=forums`.
 *
 * @param {Object} config
 * @param {string|null} config.activeForumId - Forum id or route slug currently opened, if any.
 * @param {string} [config.searchQuery] - Submitted forum search text (`GET /search/forums`).
 * @returns {Object} Forums, forum posts, opinions and loading/error state.
 */
export default function useForumsRepositoryData({ activeForumId, searchQuery = "" } = {}) {
  const [forums, setForums] = useState([]);
  const [forumsError, setForumsError] = useState(null);
  const [isLoadingForums, setIsLoadingForums] = useState(true);

  const [discoverForums, setDiscoverForums] = useState([]);

  const [searchedForums, setSearchedForums] = useState([]);
  const [settledSearchQuery, setSettledSearchQuery] = useState("");
  const normalizedSearchQuery = String(searchQuery ?? "").trim();
  // Derived so the first render after a new query already reports loading.
  const isSearchingForums = Boolean(normalizedSearchQuery) && settledSearchQuery !== normalizedSearchQuery;

  const [fetchedForum, setFetchedForum] = useState(null);
  const [isFetchingForum, setIsFetchingForum] = useState(false);

  const [forumPosts, setForumPosts] = useState([]);
  const [forumOpinions, setForumOpinions] = useState([]);
  const [forumPostsError, setForumPostsError] = useState(null);
  const [loadedPostsForumId, setLoadedPostsForumId] = useState(null);

  const [homePosts, setHomePosts] = useState([]);
  const [homePostsError, setHomePostsError] = useState(null);
  const [isLoadingHomePosts, setIsLoadingHomePosts] = useState(true);

  const joinedForum = useMemo(() => findForum(forums, activeForumId), [activeForumId, forums]);
  const discoveredForum = useMemo(
    () => findForum(discoverForums, activeForumId),
    [activeForumId, discoverForums]
  );
  const needsForumFetch = Boolean(activeForumId) && !joinedForum && !discoveredForum && !isLoadingForums;

  // Routes expose forum slugs, while `GET /forums/{forumId}/posts` expects the
  // backend id.
  const activeForum =
    joinedForum ??
    discoveredForum ??
    (findForum(fetchedForum ? [fetchedForum] : [], activeForumId) ?? null);
  const resolvedForumId = activeForum?.id ?? null;
  // Derived (not a state flag) so the very first render after the forum id is
  // known already reports loading, instead of flashing an empty list.
  const isLoadingForumPosts = Boolean(resolvedForumId) && loadedPostsForumId !== resolvedForumId;
  // One loading phase for the whole forum detail (forum + its first posts), so
  // the page appears once, complete, instead of loading in two steps.
  const isResolvingActiveForum =
    Boolean(activeForumId) &&
    ((!activeForum && (isLoadingForums || isFetchingForum || needsForumFetch)) ||
      (Boolean(activeForum) && isLoadingForumPosts));

  useEffect(() => {
    let isActive = true;
    setIsLoadingForums(true);

    Promise.all([listJoinedForums(), listDiscoverForums()])
      .then(([joined, discover]) => {
        if (isActive) {
          setForums(joined);
          setDiscoverForums(discover);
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
  }, []);

  useEffect(() => {
    if (!normalizedSearchQuery) {
      setSearchedForums([]);
      setSettledSearchQuery("");
      return undefined;
    }

    let isActive = true;

    // Forum search covers every forum, not only the ones already loaded.
    searchForums(normalizedSearchQuery)
      .then((results) => {
        if (isActive) {
          setSearchedForums(results);
        }
      })
      .catch((error) => {
        if (isActive) {
          setSearchedForums([]);
          setForumsError(error ?? new Error("Unable to search forums"));
        }
      })
      .finally(() => {
        if (isActive) {
          setSettledSearchQuery(normalizedSearchQuery);
        }
      });

    return () => {
      isActive = false;
    };
  }, [normalizedSearchQuery]);

  useEffect(() => {
    if (!needsForumFetch) {
      return undefined;
    }

    let isActive = true;
    setIsFetchingForum(true);

    fetchForumById(activeForumId)
      .then((forum) => {
        if (isActive) {
          setFetchedForum(forum);
        }
      })
      .catch((error) => {
        if (isActive) {
          setForumsError(error ?? new Error("Unable to load the forum"));
        }
      })
      .finally(() => {
        if (isActive) {
          setIsFetchingForum(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, [activeForumId, needsForumFetch]);

  useEffect(() => {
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
  }, []);

  useEffect(() => {
    if (!resolvedForumId) {
      setForumPosts([]);
      setForumOpinions([]);
      setForumPostsError(null);
      setLoadedPostsForumId(null);
      return undefined;
    }

    let isActive = true;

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
          setLoadedPostsForumId(resolvedForumId);
        }
      });

    return () => {
      isActive = false;
    };
  }, [resolvedForumId]);

  return {
    forums,
    discoverForums,
    searchedForums,
    isSearchingForums,
    activeForum,
    isResolvingActiveForum,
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
