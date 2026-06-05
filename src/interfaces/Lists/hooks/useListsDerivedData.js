import { useMemo } from "react";

import { getExploreParaTiTopTrends } from "../../../features/explore/repositories/explore.repository";
import { LISTS_FEATURED_SOURCES } from "../../../features/lists/repositories/lists.repository";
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
 * @returns {object} Sidebar data plus active list, selected news, and filtered
 * list previews.
 */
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
