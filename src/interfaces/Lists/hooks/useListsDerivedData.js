import { useMemo } from "react";

import { getExploreParaTiTopTrends } from "@/features/explore/repositories/explore.repository";
import { buildListsIndex } from "../model/listPreviewModel";

/**
 * Builds memoized read models for the Lists interface.
 *
 * The hook keeps repository-backed sidebar data together with the active list,
 * selected news item, and search-filtered overview list so rendering code does
 * not duplicate lookup or filtering rules.
 *
 * @param {object} params
 * @param {Array<object>} params.lists Available list previews.
 * @param {string|null} params.activeListId Currently opened list id.
 * @param {string|null} params.selectedNewsId Currently opened news id inside the
 * active list.
 * @param {string} params.listSearchValue Free-text search value for the lists
 * overview.
 * @param {Array<Object>} params.featuredSources Source profiles for the aside.
 * @param {boolean} params.featuredSourcesError Whether source loading failed.
 * @returns {object} Sidebar data plus active list, selected news, and filtered
 * list previews.
 */
export default function useListsDerivedData({
  lists,
  activeListId,
  selectedNewsId,
  listSearchValue,
  featuredSources = [],
  featuredSourcesError = false,
}) {
  const listsById = useMemo(() => buildListsIndex(lists), [lists]);
  const topExploreTrends = useMemo(() => getExploreParaTiTopTrends(), []);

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
    featuredSourcesError,
    activeList,
    selectedNews,
    filteredLists,
  };
}
