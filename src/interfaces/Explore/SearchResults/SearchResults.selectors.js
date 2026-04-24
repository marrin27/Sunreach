import { SEARCH_PEOPLE_RESULTS, SEARCH_NEWS_RESULTS } from "../../../features/search/repositories/searchRepository";
import { toNewsTimestamp } from "../../../shared/repositories/utils/dateContract";
import { translateStatic } from "../../../shared/i18n/translateStatic";

export const searchResultTabs = [
  { id: "top", label: translateStatic("tabs.top", {}, "Top") },
  { id: "recent", label: translateStatic("tabs.recent", {}, "Recientes") },
  { id: "people", label: translateStatic("tabs.people", {}, "Personas") },
];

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

export function getSearchTabCounters(dataset) {
  return searchResultTabs.reduce((counters, tab) => {
    const tabDataset = dataset[tab.id] ?? { people: [], news: [] };

    counters[tab.id] = {
      people: (tabDataset.people ?? []).length,
      news: (tabDataset.news ?? []).length,
    };

    return counters;
  }, {});
}

export function getSearchActiveSections({ activeTab, resultSet }) {
  const hasPeopleResults = (resultSet.people ?? []).length > 0;
  const hasNewsResults = (resultSet.news ?? []).length > 0;

  const showPeopleSection =
    (activeTab === "top" || activeTab === "personas") && hasPeopleResults;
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
