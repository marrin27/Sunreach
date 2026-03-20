import { useMemo } from "react";

import { getExploreParaTiTopTrends } from "../../../shared/repositories/exploreRepository";
import { LISTS_FEATURED_SOURCES } from "../../../shared/repositories/listRepository";
import { buildListsIndex } from "../Listas.helpers";

export default function useListasDerivedData({ lists, activeListId, selectedPostId, listSearchValue }) {
  const listsById = useMemo(() => buildListsIndex(lists), [lists]);
  const topExploreTrends = useMemo(() => getExploreParaTiTopTrends(), []);
  const featuredSources = useMemo(() => LISTS_FEATURED_SOURCES, []);

  const activeList = activeListId ? listsById.get(activeListId) : null;
  const selectedPost = activeList?.posts?.find((post) => post.id === selectedPostId) ?? null;

  const filteredLists = useMemo(() => {
    const normalizedQuery = listSearchValue.trim().toLowerCase();
    if (!normalizedQuery) return lists;

    return lists.filter(
      (list) =>
        (list.name?.toLowerCase() ?? "").includes(normalizedQuery) ||
        (list.createdBy?.displayName?.toLowerCase() ?? "").includes(normalizedQuery)
    );
  }, [listSearchValue, lists]);

  return {
    topExploreTrends,
    featuredSources,
    activeList,
    selectedPost,
    filteredLists,
  };
}
