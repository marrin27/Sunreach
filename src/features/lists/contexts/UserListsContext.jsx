import { createContext, useCallback, useContext, useMemo, useState } from "react";

import { LIMITS } from "../../../shared/constants/constants";
import { LISTS_OVERVIEW } from "../repositories/listRepository";
import { CURRENT_PROFILE_HANDLE } from "../../../shared/domain/profiles";
import { getProfileByHandle } from "../../../shared/repositories/profile/selectors";

const UserListsContext = createContext();

function normalizeList(list) {
  const limitedNews = Array.isArray(list.news)
    ? list.news.slice(0, LIMITS.listNewsMaxCount)
    : [];

  return { ...list, news: limitedNews };
}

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

export function UserListsProvider({ children }) {
  const [lists, setLists] = useState(() =>
    LISTS_OVERVIEW.slice(0, LIMITS.listsMaxCount).map(normalizeList)
  );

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
          LIMITS.listNewsMaxCount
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
      return [normalized, ...previousLists].slice(0, LIMITS.listsMaxCount);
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

export function useUserLists() {
  const context = useContext(UserListsContext);

  if (!context) {
    throw new Error("useUserLists debe usarse dentro de UserListsProvider");
  }

  return context;
}
