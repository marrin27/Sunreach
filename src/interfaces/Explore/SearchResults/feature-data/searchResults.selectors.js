import { SEARCH_PEOPLE_RESULTS, SEARCH_NEWS_RESULTS } from "../../../../features/search/repositories/search.repository";
import { translateStatic } from "../../../../i18n/translateStatic";
import { toNewsTimestamp } from "../../../../repositories/shared/dateContract";

export const SEARCH_RESULT_TABS = [
  { id: "top", label: translateStatic("tabs.top", {}, "Top") },
  { id: "recent", label: translateStatic("tabs.recent", {}, "Recientes") },
  { id: "people", label: translateStatic("tabs.people", {}, "Personas") },
];

/**
 * Builds tab-specific search result datasets from repository snapshots.
 *
 * @param {object} [params]
 * @param {Array<object>} [params.people=SEARCH_PEOPLE_RESULTS] People results.
 * @param {Array<object>} [params.news=SEARCH_NEWS_RESULTS] News results.
 * @returns {object} Dataset keyed by search tab id.
 */
export function buildSearchResultDataset({
  people = SEARCH_PEOPLE_RESULTS,
  news = SEARCH_NEWS_RESULTS,
} = {}) {
  const recentNews = [...news].sort(
    (firstNews, secondNews) => toNewsTimestamp(secondNews) - toNewsTimestamp(firstNews)
  );

  return {
    top: {
      people: people.slice(0, 3),
      news,
    },
    recent: {
      people: [],
      news: recentNews,
    },
    people: {
      people,
      news: [],
    },
  };
}

/**
 * Selects the visible result set for a search tab.
 *
 * @param {object} params
 * @param {string} params.activeTab Active search tab id.
 * @param {object} params.dataset Dataset keyed by search tab id.
 * @param {number} params.maxNews Optional news result limit.
 * @returns {object} People and news arrays for the selected tab.
 */
export function selectSearchTabResultSet({
  activeTab,
  dataset,
  maxNews,
}) {
  const sourceSet = dataset[activeTab] ?? dataset.top ?? { people: [], news: [] };

  return {
    people: sourceSet.people ?? [],
    news:
      typeof maxNews === "number"
        ? (sourceSet.news ?? []).slice(0, maxNews)
        : sourceSet.news ?? [],
  };
}

/**
 * Counts people and news results for each search tab.
 *
 * @param {object} dataset Dataset keyed by search tab id.
 * @returns {object} Result counters keyed by tab id.
 */
export function getSearchTabCounters(dataset) {
  return SEARCH_RESULT_TABS.reduce((counters, tab) => {
    const tabDataset = dataset[tab.id] ?? { people: [], news: [] };

    counters[tab.id] = {
      people: (tabDataset.people ?? []).length,
      news: (tabDataset.news ?? []).length,
    };

    return counters;
  }, {});
}

/**
 * Resolves which result sections should be rendered for a selected tab.
 *
 * @param {object} params
 * @param {string} params.activeTab Active search tab id.
 * @param {object} params.resultSet Selected result set.
 * @returns {object} Section visibility flags and ordered section ids.
 */
export function getSearchActiveSections({ activeTab, resultSet }) {
  const hasPeopleResults = (resultSet.people ?? []).length > 0;
  const hasNewsResults = (resultSet.news ?? []).length > 0;

  const showPeopleSection =
    (activeTab === "top" || activeTab === "people") && hasPeopleResults;
  const showNewsSection = hasNewsResults;

  const sections = [];
  if (showPeopleSection) {
    sections.push("people");
  }
  if (showNewsSection) {
    sections.push("news");
  }

  return {
    hasPeopleResults,
    hasNewsResults,
    showPeopleSection,
    showNewsSection,
    sections,
    isEmpty: sections.length === 0,
  };
}
