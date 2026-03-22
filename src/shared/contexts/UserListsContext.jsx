import { createContext, useCallback, useContext, useMemo, useState } from "react";

import { LIMITS } from "../constants/constants";
import { LISTS_OVERVIEW } from "../repositories/listRepository";
import { CURRENT_PROFILE_HANDLE } from "../domain/profiles";
import { getProfileByHandle } from "../repositories/profile/selectors";

const UserListsContext = createContext();

function normalizeList(list) {
  const limitedPosts = Array.isArray(list.posts)
    ? list.posts.slice(0, LIMITS.listPostsMaxCount)
    : [];

  return { ...list, posts: limitedPosts };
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

  const isPostSaved = useCallback(
    (postId) =>
      ownedLists.some((list) =>
        (list.posts ?? []).some((post) => post.id === postId)
      ),
    [ownedLists]
  );

  const isPostInList = useCallback(
    (postId, listId) =>
      lists.some(
        (list) =>
          list.id === listId && (list.posts ?? []).some((post) => post.id === postId)
      ),
    [lists]
  );

  const addPostToList = useCallback((post, listId) => {
    if (!post || !listId) return;

    setLists((previousLists) =>
      previousLists.map((list) => {
        if (list.id !== listId) return list;

        const alreadySaved = (list.posts ?? []).some(
          (item) => item.id === post.id
        );

        if (alreadySaved) {
          return list;
        }

        const updatedPosts = [post, ...(list.posts ?? [])].slice(
          0,
          LIMITS.listPostsMaxCount
        );

        return { ...list, posts: updatedPosts };
      })
    );
  }, []);

  const removePostFromList = useCallback((postId, listId) => {
    if (!postId || !listId) return;

    setLists((previousLists) =>
      previousLists.map((list) => {
        if (list.id !== listId) return list;

        const filteredPosts = (list.posts ?? []).filter((post) => post.id !== postId);

        return { ...list, posts: filteredPosts };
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
    (values, initialPost = null) => {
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
        posts: initialPost ? [initialPost] : [],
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
      isPostSaved,
      isPostInList,
      addPostToList,
      removePostFromList,
      createList,
      saveList,
      updateList,
      removeList,
    }),
    [
      addPostToList,
      createList,
      isPostInList,
      isPostSaved,
      lists,
      ownedLists,
      removeList,
      removePostFromList,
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
