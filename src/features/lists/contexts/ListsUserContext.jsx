import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

import { isMockApiMode } from "@/api/httpClient";
import { getCurrentUser } from "@/features/user/repositories";
import {
  addPostToList as addPostToListRequest,
  createList as createListRequest,
  getAllListPosts,
  listListsOverview,
  removeList as removeListRequest,
  removePostFromList as removePostFromListRequest,
  savePublicList,
  updateListPostPosition,
} from "../repositories/lists.repository";
import { LIST_LIMITS } from "../model/listLimits";
import {
  ensureReadLaterList,
  READ_LATER_LIST_ID,
} from "../model/ensureReadLaterList";
import { LISTS_OVERVIEW } from "../repositories/lists.repository";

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

export function UserListsProvider({ children }) {
  const currentUser = useMemo(() => getCurrentUser(), []);
  const [lists, setLists] = useState(() =>
    isMockApiMode("lists")
      ? ensureReadLaterList(LISTS_OVERVIEW, currentUser)
          .slice(0, LIST_LIMITS.maxCount)
          .map(normalizeList)
      : []
  );
  const [listsError, setListsError] = useState(false);
  const [listPostsLoadingId, setListPostsLoadingId] = useState(null);
  const [listPostsErrorId, setListPostsErrorId] = useState(null);
  const loadSequence = useRef(0);

  useEffect(() => {
    let isActive = true;

    async function loadLists() {
      try {
        const repositoryLists = await listListsOverview();
        if (!isActive) return;
        const nextLists = isMockApiMode("lists")
          ? ensureReadLaterList(repositoryLists, currentUser)
              .slice(0, LIST_LIMITS.maxCount)
              .map(normalizeList)
          : repositoryLists.slice(0, LIST_LIMITS.maxCount).map(normalizeList);
        setLists(nextLists);
        setListsError(false);
      } catch (error) {
        if (!isActive) return;
        // eslint-disable-next-line no-console
        console.error("Lists failed to load", error);
        setListsError(true);
      }
    }

    loadLists();
    return () => {
      isActive = false;
    };
  }, [currentUser]);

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
    if (isMockApiMode("lists")) {
      return;
    }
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
    if (isMockApiMode("lists")) return;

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

  const updateList = useCallback((listId, values) => {
    if (!listId || !values) return;
    setLists((previousLists) =>
      previousLists.map((list) =>
        String(list.id) === String(listId) ? { ...list, ...values } : list
      )
    );
  }, []);

  const saveList = useCallback(
    async (list) => {
      if (!list?.id) return false;
      await savePublicList(list.id);
      setLists((previousLists) => {
        if (previousLists.some((entry) => String(entry.id) === String(list.id))) {
          return previousLists;
        }
        return [
          normalizeList({ ...list, createdBy: { ...list.createdBy, isCurrentUser: false } }),
          ...previousLists,
        ].slice(0, LIST_LIMITS.maxCount);
      });
      return true;
    },
    []
  );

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
      listPostsErrorId,
      listPostsLoadingId,
      loadListPosts,
      ownedLists,
      removeList,
      removeNewsFromList,
      movePostInList,
      saveList,
      updateList,
    ]
  );

  return (
    <ListsUserContext.Provider value={contextValue}>
      {children}
    </ListsUserContext.Provider>
  );
}

export function useUserLists() {
  const context = useContext(ListsUserContext);
  if (!context) throw new Error("useUserLists must be used within UserListsProvider");
  return context;
}
