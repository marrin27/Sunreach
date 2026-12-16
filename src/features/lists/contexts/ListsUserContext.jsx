import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

import { useAuthenticatedUser } from "@/application/auth/useAuthenticatedUser";
import {
  addPostToList as addPostToListRequest,
  createList as createListRequest,
  getAllListPosts,
  listListsOverview,
  removeList as removeListRequest,
  removePostFromList as removePostFromListRequest,
  savePublicList,
  getListById,
  updateListDefaultSort,
  updateListDetails,
  updateListPostPosition,
} from "../repositories/lists.repository";
import { LIST_LIMITS } from "../model/listLimits";
import { READ_LATER_LIST_ID } from "../model/ensureReadLaterList";

const ListsUserContext = createContext();

function normalizeList(list) {
  const limitedNews = Array.isArray(list.news)
    ? list.news.slice(0, LIST_LIMITS.newsMaxCount)
    : [];
  return { ...list, news: limitedNews };
}

function getPostId(news) {
  return news?.postId ?? news?._id ?? news?.id ?? null;
}

function getListId(list) {
  return String(list?.id ?? list?.routeId ?? "");
}

function findList(lists, id) {
  return lists.find(
    (list) =>
      String(list.id) === String(id) || String(list.routeId) === String(id)
  ) ?? null;
}

/**
 * Maintains the current user's list overview and loaded post snapshots.
 *
 * The provider keeps overview data and detailed list posts in separate stages:
 * initial loading obtains names and counts, while `loadListPosts` loads visible
 * posts on demand. A sequence guard prevents an older request from overwriting
 * state after the user changes lists.
 *
 * @param {Object} props Component props.
 * @param {import("react").ReactNode} props.children Descendant components.
 * @returns {import("react").ReactElement} Lists context provider.
 */
export function UserListsProvider({ children }) {
  // Reactive on purpose: the provider lives above the router, so it must reload
  // (and drop the previous account's lists) whenever the signed-in user changes.
  const currentUser = useAuthenticatedUser();
  const currentUserId = String(currentUser?.id ?? currentUser?._id ?? "");
  // `lists` is the provider's optimistic source of truth: it combines summaries,
  // details loaded on demand, and immediate results from local mutations.
  const [lists, setLists] = useState([]);
  const [listsError, setListsError] = useState(false);
  const [isLoadingLists, setIsLoadingLists] = useState(true);
  const [listPostsLoadingId, setListPostsLoadingId] = useState(null);
  const [listPostsErrorId, setListPostsErrorId] = useState(null);
  const loadSequence = useRef(0);

  useEffect(() => {
    let isActive = true;

    // Invalidate in-flight list-post loads and clear the previous user's data.
    loadSequence.current += 1;
    setLists([]);
    setListsError(false);
    setListPostsLoadingId(null);
    setListPostsErrorId(null);

    if (!currentUserId) {
      setIsLoadingLists(false);
      return undefined;
    }

    setIsLoadingLists(true);

    async function loadLists() {
      try {
        const repositoryLists = await listListsOverview();
        if (!isActive) return;
        const nextLists = repositoryLists
          .slice(0, LIST_LIMITS.maxCount)
          .map(normalizeList);
        setLists(nextLists);
        setListsError(false);
      } catch (error) {
        if (!isActive) return;
        // eslint-disable-next-line no-console
        console.error("Lists failed to load", error);
        setListsError(true);
      } finally {
        if (isActive) {
          setIsLoadingLists(false);
        }
      }
    }

    loadLists();
    return () => {
      isActive = false;
    };
  }, [currentUserId]);

  const ownedLists = useMemo(
    () =>
      lists.filter(
        (list) => list.createdBy?.isCurrentUser || list.id === READ_LATER_LIST_ID
      ),
    [lists]
  );

  const isNewsSaved = useCallback(
    (newsId) =>
      ownedLists.some((list) =>
        (list.news ?? []).some((news) => news.id === newsId)
      ),
    [ownedLists]
  );

  const isNewsInList = useCallback(
    (newsId, listId) =>
      lists.some(
        (list) =>
          (getListId(list) === String(listId) ||
            String(list.routeId) === String(listId)) &&
          (list.news ?? []).some((news) => news.id === newsId)
      ),
    [lists]
  );

  const loadListPosts = useCallback(async (listId, sort = "manual") => {
    if (!listId) return;
    // This counter identifies the latest load. If the user changes lists while
    // a request is in flight, the older result is ignored.
    const sequence = ++loadSequence.current;
    setListPostsLoadingId(String(listId));
    setListPostsErrorId(null);

    try {
      const { items, count } = await getAllListPosts(listId, sort);
      if (sequence !== loadSequence.current) return;
      const news = items.map((item) => item.post ?? item);
      setLists((previousLists) =>
        previousLists.map((list) =>
          getListId(list) === String(listId)
            ? {
                ...list,
                news: news.slice(0, LIST_LIMITS.newsMaxCount),
                newsCount: count,
                newsLoaded: true,
              }
            : list
        )
      );
    } catch (error) {
      if (sequence !== loadSequence.current) return;
      setListPostsErrorId(String(listId));
      // eslint-disable-next-line no-console
      console.error("List posts failed to load", error);
    } finally {
      if (sequence === loadSequence.current) setListPostsLoadingId(null);
    }
  }, []);

  const refreshListOverview = useCallback(async () => {
    const overviewLists = await listListsOverview();
    setLists((previousLists) => {
      const previousById = new Map(previousLists.map((list) => [getListId(list), list]));
      return overviewLists.slice(0, LIST_LIMITS.maxCount).map((overviewList) => {
        const currentList = previousById.get(getListId(overviewList));
        if (!currentList) return normalizeList(overviewList);

        return normalizeList({
          ...currentList,
          ...overviewList,
          news: currentList.newsLoaded ? currentList.news : overviewList.news,
          newsLoaded: currentList.newsLoaded ?? overviewList.newsLoaded,
        });
      });
    });
  }, []);

  const addNewsToList = useCallback(
    async (news, listId) => {
      if (!news || !listId) return false;
      const target = findList(lists, listId);
      if (!target) throw new Error("Target list was not found");
      // Check for duplicates before calling the backend to keep UI operations
      // idempotent and avoid adding the same entity twice.
      if ((target.news ?? []).some((item) => item.id === news.id)) return false;

      const postId = getPostId(news);
      if (!postId) throw new Error("Post id is required to add it to a list");
      await addPostToListRequest(target.id, postId);

      setLists((previousLists) =>
        previousLists.map((list) =>
          String(list.id) === String(target.id)
            ? {
                ...list,
                news: [news, ...(list.news ?? [])].slice(0, LIST_LIMITS.newsMaxCount),
                newsCount: Number(list.newsCount ?? list.news?.length ?? 0) + 1,
              }
            : list
        )
      );
      try {
        await refreshListOverview();
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error("List overview failed to refresh after adding a post", error);
      }
      return true;
    },
    [lists, refreshListOverview]
  );

  const removeNewsFromList = useCallback(
    async (newsId, listId) => {
      if (!newsId || !listId) return false;
      const target = findList(lists, listId);
      if (!target) throw new Error("Target list was not found");
      const news = (target.news ?? []).find((item) => item.id === newsId);
      if (!news) return false;

      const postId = getPostId(news);
      if (!postId) throw new Error("Post id is required to remove it from a list");
      await removePostFromListRequest(target.id, postId);

      setLists((previousLists) =>
        previousLists.map((list) =>
          String(list.id) === String(target.id)
            ? {
                ...list,
                news: (list.news ?? []).filter((item) => item.id !== newsId),
                newsCount: Math.max(0, Number(list.newsCount ?? list.news?.length ?? 0) - 1),
              }
            : list
        )
      );
      try {
        await refreshListOverview();
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error("List overview failed to refresh after removing a post", error);
      }
      return true;
    },
    [lists, refreshListOverview]
  );

  const movePostInList = useCallback(
    async (listId, newsId, direction) => {
      const target = findList(lists, listId);
      if (!target?.createdBy?.isCurrentUser) {
        throw new Error("Only the list creator can reorder posts");
      }

      const news = [...(target.news ?? [])];
      const currentIndex = news.findIndex((item) => item.id === newsId);
      const nextIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;
      if (currentIndex < 0 || nextIndex < 0 || nextIndex >= news.length) return false;

      // The backend uses numeric positions, not array indexes. Reaching an edge
      // increments or decrements a neighbor position; otherwise, the midpoint
      // avoids rewriting every position in the list.
      const currentPost = news[currentIndex];
      const neighbor = news[nextIndex];
      const neighborPosition = Number(neighbor.position ?? nextIndex * 1000);
      const adjacentPosition =
        direction === "up"
          ? Number(news[nextIndex - 1]?.position ?? (nextIndex - 1) * 1000)
          : Number(news[nextIndex + 1]?.position ?? (nextIndex + 1) * 1000);
      const position =
        direction === "up"
          ? nextIndex > 0
            ? (adjacentPosition + neighborPosition) / 2
            : neighborPosition - 1
          : nextIndex < news.length - 1
            ? (neighborPosition + adjacentPosition) / 2
            : neighborPosition + 1;
      const postId = getPostId(currentPost);
      if (!postId) throw new Error("Post id is required to reorder it");

      await updateListPostPosition(target.id, postId, position);
      [news[currentIndex], news[nextIndex]] = [news[nextIndex], news[currentIndex]];
      news[nextIndex === currentIndex - 1 ? currentIndex - 1 : currentIndex + 1] = {
        ...currentPost,
        position,
      };

      setLists((previousLists) =>
        previousLists.map((list) =>
          String(list.id) === String(target.id) ? { ...list, news } : list
        )
      );
      return true;
    },
    [lists]
  );

  // Drag and drop: moves one post to a target index of a private list the user
  // owns. Only the moved post gets a new position (between its new neighbors), so
  // the rest of the list is not rewritten.
  const movePostToIndex = useCallback(
    async (listId, newsId, targetIndex) => {
      const target = findList(lists, listId);
      if (!target?.createdBy?.isCurrentUser || target.visibility === "public") {
        throw new Error("Only private lists you own can be reordered");
      }

      const news = [...(target.news ?? [])];
      const from = news.findIndex((item) => item.id === newsId);
      const to = Math.max(0, Math.min(Number(targetIndex), news.length - 1));
      if (from < 0 || Number.isNaN(to) || from === to) return false;

      const moved = news[from];
      const rest = news.filter((_, index) => index !== from);
      const previous = rest[to - 1];
      const next = rest[to];
      const positionOf = (item, index) => Number(item?.position ?? index * 1000);
      let position = 0;
      if (previous && next) {
        position = (positionOf(previous, to - 1) + positionOf(next, to)) / 2;
      } else if (previous) {
        position = positionOf(previous, to - 1) + 1;
      } else if (next) {
        position = positionOf(next, to) - 1;
      }

      const postId = getPostId(moved);
      if (!postId) throw new Error("Post id is required to reorder it");

      const reordered = [...rest.slice(0, to), { ...moved, position }, ...rest.slice(to)];
      const applyNews = (nextNews) =>
        setLists((previousLists) =>
          previousLists.map((list) =>
            String(list.id) === String(target.id) ? { ...list, news: nextNews } : list
          )
        );

      applyNews(reordered);
      try {
        await updateListPostPosition(target.id, postId, position);
      } catch (error) {
        applyNews(news);
        throw error;
      }
      return true;
    },
    [lists]
  );

  // Leaving a list detail drops its loaded posts so coming back never flashes
  // the order of the previous visit before the list is loaded again.
  const clearListPosts = useCallback((listId) => {
    setLists((previousLists) =>
      previousLists.map((list) =>
        String(list.id) === String(listId) ? { ...list, news: [], newsLoaded: false } : list
      )
    );
  }, []);

  // Stores the sort chosen in an owned private list. The list detail calls it
  // lazily, when the user leaves the list, so browsing never costs a request.
  const persistListSort = useCallback(async (listId, nextSort, previousSort) => {
    const applySort = (defaultSort) =>
      setLists((previousLists) =>
        previousLists.map((list) =>
          String(list.id) === String(listId) ? { ...list, defaultSort } : list
        )
      );

    applySort(nextSort);
    try {
      await updateListDefaultSort(listId, nextSort);
    } catch (error) {
      applySort(previousSort ?? "manual");
      throw error;
    }
  }, []);

  // Latest lists, read by async actions that must restore what was there before.
  const listsRef = useRef(lists);
  listsRef.current = lists;

  // Optimistic edit of name, description and visibility: the list changes at
  // once and is restored if the API rejects the update.
  const updateList = useCallback(async (listId, values) => {
    if (!listId || !values) return;
    const changes = {};
    for (const key of ["name", "description", "visibility"]) {
      if (values[key] !== undefined) changes[key] = values[key];
    }
    if (Object.keys(changes).length === 0) return;

    const current = listsRef.current.find((list) => String(list.id) === String(listId));
    const previousValues = current
      ? Object.fromEntries(Object.keys(changes).map((key) => [key, current[key]]))
      : null;
    setLists((previousLists) =>
      previousLists.map((list) =>
        String(list.id) === String(listId) ? { ...list, ...changes } : list
      )
    );

    try {
      await updateListDetails(listId, changes);
    } catch (error) {
      if (previousValues) {
        setLists((previousLists) =>
          previousLists.map((list) =>
            String(list.id) === String(listId) ? { ...list, ...previousValues } : list
          )
        );
      }
      throw error;
    }
  }, []);

  // Lists opened without being the user's own or saved (for example from another
  // profile) live in `lists` flagged `isExternal`, so the detail view can load
  // and sort their posts like any other list, while the overview hides them.
  const externalRequestsRef = useRef(new Map());

  const ensureList = useCallback(async (listId) => {
    const id = String(listId ?? "").trim();
    if (!id) return null;

    const known = findList(listsRef.current, id);
    if (known) return known;
    if (externalRequestsRef.current.has(id)) return externalRequestsRef.current.get(id);

    const request = getListById(id)
      .then((list) => {
        if (!list) return null;
        const external = { ...normalizeList(list), isExternal: true };
        setLists((previousLists) =>
          previousLists.some((entry) => String(entry.id) === String(external.id))
            ? previousLists
            : [external, ...previousLists]
        );
        return external;
      })
      .catch(() => null)
      .finally(() => {
        externalRequestsRef.current.delete(id);
      });

    externalRequestsRef.current.set(id, request);
    return request;
  }, []);

  const saveList = useCallback(
    async (list) => {
      if (!list?.id) return false;
      await savePublicList(list.id);
      setLists((previousLists) => {
        if (previousLists.some((entry) => String(entry.id) === String(list.id))) {
          return previousLists.map((entry) =>
            String(entry.id) === String(list.id) ? { ...entry, isExternal: false } : entry
          );
        }
        return [
          normalizeList({
            ...list,
            isExternal: false,
            createdBy: { ...list.createdBy, isCurrentUser: false },
          }),
          ...previousLists,
        ].slice(0, LIST_LIMITS.maxCount);
      });
      return true;
    },
    []
  );

  // Unsaving keeps the list loaded (as external) so a detail view opened from a
  // profile stays on screen instead of vanishing.
  const unsaveList = useCallback(async (listId) => {
    const target = findList(listsRef.current, listId);
    if (!target) return false;

    await removeListRequest(target.id);
    setLists((previousLists) =>
      previousLists.map((entry) =>
        String(entry.id) === String(target.id) ? { ...entry, isExternal: true } : entry
      )
    );
    return true;
  }, []);

  const removeList = useCallback(async (listId) => {
    if (!listId || listId === READ_LATER_LIST_ID) {
      return false;
    }
    const target = findList(lists, listId);
    if (!target) {
      return false;
    }

    await removeListRequest(target.id);
    setLists((previousLists) => {
      return previousLists.filter(
        (list) =>
          String(list.id) !== String(target.id) &&
          (target.routeId == null ||
            String(list.routeId) !== String(target.routeId))
      );
    });
    return true;
  }, [lists]);

  const createList = useCallback(
    async (values, initialNews = null) => {
      const baseValues = values ?? {};
      const created = await createListRequest({
        title: baseValues.name,
        description: baseValues.description,
        visibility: baseValues.visibility ?? "private",
        defaultSort: baseValues.defaultSort ?? "manual",
      });
      const nextList = normalizeList({
        ...created,
        createdBy: {
          ...created.createdBy,
          displayName: created.createdBy?.displayName ?? currentUser?.displayName ?? "You",
          handle: created.createdBy?.handle ?? currentUser?.handle ?? "",
          isCurrentUser: true,
        },
        news: [],
        newsCount: 0,
        newsLoaded: true,
      });

      if (initialNews) {
        const postId = getPostId(initialNews);
        if (!postId) throw new Error("Post id is required to add it to a list");
        try {
          await addPostToListRequest(nextList.id, postId);
          nextList.news = [initialNews];
          nextList.newsCount = 1;
          nextList.newsLoaded = true;
        } catch (error) {
          setLists((previousLists) => [nextList, ...previousLists]);
          throw error;
        }
      }
      setLists((previousLists) => [nextList, ...previousLists]);
      return nextList;
    },
    [currentUser]
  );

  const contextValue = useMemo(
    () => ({
      lists,
      ownedLists,
      listsError,
      isLoadingLists,
      listPostsLoadingId,
      listPostsErrorId,
      loadListPosts,
      isNewsSaved,
      isNewsInList,
      addNewsToList,
      removeNewsFromList,
      movePostInList,
      createList,
      saveList,
      unsaveList,
      ensureList,
      movePostToIndex,
      clearListPosts,
      persistListSort,
      updateList,
      removeList,
    }),
    [
      addNewsToList,
      createList,
      isNewsInList,
      isNewsSaved,
      lists,
      listsError,
      isLoadingLists,
      listPostsErrorId,
      listPostsLoadingId,
      loadListPosts,
      ownedLists,
      removeList,
      removeNewsFromList,
      movePostInList,
      saveList,
      unsaveList,
      ensureList,
      movePostToIndex,
      clearListPosts,
      persistListSort,
      updateList,
    ]
  );

  return (
    <ListsUserContext.Provider value={contextValue}>
      {children}
    </ListsUserContext.Provider>
  );
}

/**
 * Exported React hook that provides the current module state or behavior.
 * @returns {Object} Hook state, derived values, and actions where applicable.
 */
export function useUserLists() {
  const context = useContext(ListsUserContext);
  if (!context) throw new Error("useUserLists must be used within UserListsProvider");
  return context;
}
