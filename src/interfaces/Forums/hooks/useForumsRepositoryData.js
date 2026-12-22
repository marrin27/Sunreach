import { useCallback, useEffect, useMemo, useState } from "react";

import {
  fetchForumById,
  listDiscoverForums,
  listForumHomePosts,
  listForumPosts,
  listJoinedForums,
  searchForums,
} from "@/features/forums/repositories";

const EMPTY_PAGE_STATE = { nextCursor: null, hasMore: false, isLoading: false, error: null };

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
 * @param {string} [config.activeForumTab="opinions"] - Forum detail tab being shown; only its timeline is loaded.
 * @param {string} [config.searchQuery] - Submitted forum search text (`GET /search/forums`).
 * @returns {Object} Forums, forum posts, opinions and loading/error state.
 */
export default function useForumsRepositoryData({
  activeForumId,
  activeForumTab = "opinions",
  searchQuery = "",
} = {}) {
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

  // Each forum tab loads its own timeline the first time it is shown, like the
  // Profile tabs, instead of fetching news and opinions together on open.
  const [forumPosts, setForumPosts] = useState([]);
  const [forumOpinions, setForumOpinions] = useState([]);
  const [forumPostsError, setForumPostsError] = useState(null);
  const [newsLoadedForumId, setNewsLoadedForumId] = useState(null);
  const [opinionsLoadedForumId, setOpinionsLoadedForumId] = useState(null);
  const [newsPage, setNewsPage] = useState(EMPTY_PAGE_STATE);
  const [opinionsPage, setOpinionsPage] = useState(EMPTY_PAGE_STATE);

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
  const shownForumTab = activeForumTab || "opinions";
  const wantsNews = Boolean(resolvedForumId) && shownForumTab === "news";
  const wantsOpinions = Boolean(resolvedForumId) && shownForumTab === "opinions";
  const isLoadingForumPosts =
    (wantsNews && newsLoadedForumId !== resolvedForumId) ||
    (wantsOpinions && opinionsLoadedForumId !== resolvedForumId);
  // Only the forum itself gates the page; each tab shows its own loading state,
  // so switching tabs never replaces the whole detail.
  const isResolvingActiveForum =
    Boolean(activeForumId) &&
    !activeForum &&
    (isLoadingForums || isFetchingForum || needsForumFetch);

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
    // A different forum starts from scratch.
    setForumPosts([]);
    setForumOpinions([]);
    setForumPostsError(null);
    setNewsLoadedForumId(null);
    setOpinionsLoadedForumId(null);
    setNewsPage(EMPTY_PAGE_STATE);
    setOpinionsPage(EMPTY_PAGE_STATE);
  }, [resolvedForumId]);

  useEffect(() => {
    if (!wantsNews || newsLoadedForumId === resolvedForumId) {
      return undefined;
    }

    let isActive = true;

    listForumPosts(resolvedForumId, { types: ["news"] })
      .then((page) => {
        if (isActive) {
          setForumPosts(page.items);
          setNewsPage({ ...EMPTY_PAGE_STATE, nextCursor: page.nextCursor, hasMore: page.hasMore });
        }
      })
      .catch((error) => {
        if (isActive) {
          setForumPostsError(error ?? new Error("Unable to load forum posts"));
        }
      })
      .finally(() => {
        if (isActive) {
          setNewsLoadedForumId(resolvedForumId);
        }
      });

    return () => {
      isActive = false;
    };
  }, [newsLoadedForumId, resolvedForumId, wantsNews]);

  useEffect(() => {
    if (!wantsOpinions || opinionsLoadedForumId === resolvedForumId) {
      return undefined;
    }

    let isActive = true;

    listForumPosts(resolvedForumId, { types: ["opinion"] })
      .then((page) => {
        if (isActive) {
          setForumOpinions(page.items);
          setOpinionsPage({ ...EMPTY_PAGE_STATE, nextCursor: page.nextCursor, hasMore: page.hasMore });
        }
      })
      .catch((error) => {
        if (isActive) {
          setForumPostsError(error ?? new Error("Unable to load forum posts"));
        }
      })
      .finally(() => {
        if (isActive) {
          setOpinionsLoadedForumId(resolvedForumId);
        }
      });

    return () => {
      isActive = false;
    };
  }, [opinionsLoadedForumId, resolvedForumId, wantsOpinions]);

  const loadMoreForumPosts = useCallback(
    async ({ types, page, setPage, setItems }) => {
      if (!resolvedForumId || !page.hasMore || !page.nextCursor || page.isLoading) {
        return;
      }

      setPage((previous) => ({ ...previous, isLoading: true, error: null }));
      try {
        const next = await listForumPosts(resolvedForumId, { types, cursor: page.nextCursor });
        setItems((previous) => {
          const seen = new Set(previous.map((item) => item.id));
          return [...previous, ...next.items.filter((item) => !seen.has(item.id))];
        });
        setPage({ nextCursor: next.nextCursor, hasMore: next.hasMore, isLoading: false, error: null });
      } catch (error) {
        setPage((previous) => ({ ...previous, isLoading: false, error }));
      }
    },
    [resolvedForumId]
  );

  const forumPostsPagination = {
    hasMore: newsPage.hasMore,
    isLoading: newsPage.isLoading,
    error: newsPage.error,
    onLoadMore: () =>
      loadMoreForumPosts({ types: ["news"], page: newsPage, setPage: setNewsPage, setItems: setForumPosts }),
  };
  const forumOpinionsPagination = {
    hasMore: opinionsPage.hasMore,
    isLoading: opinionsPage.isLoading,
    error: opinionsPage.error,
    onLoadMore: () =>
      loadMoreForumPosts({
        types: ["opinion"],
        page: opinionsPage,
        setPage: setOpinionsPage,
        setItems: setForumOpinions,
      }),
  };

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
    forumPostsPagination,
    forumOpinionsPagination,
    isLoadingForumPosts,
    homePosts,
    homePostsError,
    isLoadingHomePosts,
  };
}
