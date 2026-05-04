import { useMemo } from "react";

import { getExploreParaTiTopTrends } from "../../../features/explore/repositories/exploreRepository";
import { LISTS_FEATURED_SOURCES } from "../../../features/lists/repositories/listRepository";
import { buildListsIndex } from "../feature-data/lists.previewModel";

export default function useListsDerivedData({ lists, activeListId, selectedNewsId, listSearchValue }) {
  const listsById = useMemo(() => buildListsIndex(lists), [lists]);
  const topExploreTrends = useMemo(() => getExploreParaTiTopTrends(), []);
  const featuredSources = useMemo(() => LISTS_FEATURED_SOURCES, []);

  const activeList = activeListId ? listsById.get(activeListId) : null;
  const selectedNews = activeList?.news?.find((news) => news.id === selectedNewsId) ?? null;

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
    selectedNews,
    filteredLists,
  };
}
