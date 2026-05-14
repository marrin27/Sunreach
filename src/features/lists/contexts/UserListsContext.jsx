import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { LIST_LIMITS } from "../model/listLimits";
import { LISTS_OVERVIEW, listListsOverview } from "../repositories/listRepository";
import { CURRENT_PROFILE_HANDLE } from "@/repositories/profile/currentUser";
import { getProfileByHandle } from "../../../repositories/profile/selectors";

const UserListsContext = createContext();

/**
 * Applies list limits to a list before it enters mutable user-list state.
 *
 * @param {object} list Source list.
 * @returns {object} List with capped news collection.
 */
function normalizeList(list) {
  const limitedNews = Array.isArray(list.news)
    ? list.news.slice(0, LIST_LIMITS.newsMaxCount)
    : [];

  return { ...list, news: limitedNews };
}

/**
 * Generates a readable user-list id from a list name.
 *
 * @param {string} name User-provided list name.
 * @returns {string} Unique list id.
 */
function generateListId(name) {
  const baseId = name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");

  const timestamp = Date.now();
  return baseId ? `${baseId}-${timestamp}` : `lista-${timestamp}`;
}

/**
 * Provides mutable user-list state on top of the repository seed data.
 *
 * The simulated backend caps list count and per-list news count here so views
 * can use one consistent list mutation contract.
 *
 * @param {object} props
 * @param {import("react").ReactNode} props.children Provider subtree.
 * @returns {import("react").ReactElement} User lists provider.
 */
export function UserListsProvider({ children }) {
  const [lists, setLists] = useState(() =>
    LISTS_OVERVIEW.slice(0, LIST_LIMITS.maxCount).map(normalizeList)
  );

  useEffect(() => {
    let isActive = true;

    async function loadLists() {
      const repositoryLists = await listListsOverview();
      if (!isActive) {
        return;
      }

      setLists(repositoryLists.slice(0, LIST_LIMITS.maxCount).map(normalizeList));
    }

    loadLists();

    return () => {
      isActive = false;
    };
  }, []);

  const currentProfile = useMemo(
    () => getProfileByHandle(CURRENT_PROFILE_HANDLE),
    []
  );

  const ownedLists = useMemo(
    () =>
      lists.filter(
        (list) => list.createdBy?.isCurrentUser || list.id === "ver-mas-tarde"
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
          list.id === listId && (list.news ?? []).some((news) => news.id === newsId)
      ),
    [lists]
  );

  const addNewsToList = useCallback((news, listId) => {
    if (!news || !listId) return;

    setLists((previousLists) =>
      previousLists.map((list) => {
        if (list.id !== listId) return list;

        const alreadySaved = (list.news ?? []).some(
          (item) => item.id === news.id
        );

        if (alreadySaved) {
          return list;
        }

        const updatedNews = [news, ...(list.news ?? [])].slice(
          0,
          LIST_LIMITS.newsMaxCount
        );

        return { ...list, news: updatedNews };
      })
    );
  }, []);

  const removeNewsFromList = useCallback((newsId, listId) => {
    if (!newsId || !listId) return;

    setLists((previousLists) =>
      previousLists.map((list) => {
        if (list.id !== listId) return list;

        const filteredNews = (list.news ?? []).filter((news) => news.id !== newsId);

        return { ...list, news: filteredNews };
      })
    );
  }, []);

  const updateList = useCallback((listId, values) => {
    if (!listId || !values) return;

    setLists((previousLists) =>
      previousLists.map((list) =>
        list.id === listId ? { ...list, ...values } : list
      )
    );
  }, []);

  const saveList = useCallback((list) => {
    if (!list?.id) return;

    setLists((previousLists) => {
      if (previousLists.some((entry) => entry.id === list.id)) {
        return previousLists;
      }

      const normalized = normalizeList(list);
      return [normalized, ...previousLists].slice(0, LIST_LIMITS.maxCount);
    });
  }, []);

  const removeList = useCallback((listId) => {
    if (!listId) return;

    setLists((previousLists) => previousLists.filter((list) => list.id !== listId));
  }, []);

  const createList = useCallback(
    (values, initialNews = null) => {
      const baseValues = values ?? {};
      const nextId = generateListId(baseValues.name || "lista");
      const creator = currentProfile
        ? {
            displayName: currentProfile.displayName,
            handle: currentProfile.handle,
            isCurrentUser: true,
          }
        : { displayName: "Tú", handle: "@tu_cuenta", isCurrentUser: true };

      const nextList = normalizeList({
        id: nextId,
        name: baseValues.name?.trim() || "Nueva lista",
        description: baseValues.description?.trim() || "",
        visibility: baseValues.visibility || "public",
        createdBy: creator,
        news: initialNews ? [initialNews] : [],
      });

      setLists((previousLists) => [nextList, ...previousLists]);
      return nextList;
    },
    [currentProfile]
  );

  const contextValue = useMemo(
    () => ({
      lists,
      ownedLists,
      isNewsSaved,
      isNewsInList,
      addNewsToList,
      removeNewsFromList,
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
      ownedLists,
      removeList,
      removeNewsFromList,
      saveList,
      updateList,
    ]
  );

  return (
    <UserListsContext.Provider value={contextValue}>
      {children}
    </UserListsContext.Provider>
  );
}

/**
 * Reads user-list state and mutation helpers.
 *
 * @returns {object} Lists, ownership selectors, and list/news mutation helpers.
 */
export function useUserLists() {
  const context = useContext(UserListsContext);

  if (!context) {
    throw new Error("useUserLists must be used within UserListsProvider");
  }

  return context;
}
