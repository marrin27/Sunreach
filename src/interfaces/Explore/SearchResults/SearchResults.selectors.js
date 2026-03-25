import { SEARCH_PEOPLE_RESULTS, SEARCH_NEWS_RESULTS } from "../../../shared/repositories/searchRepository";

export const searchResultTabs = [
  { id: "top", label: "Top" },
  { id: "recientes", label: "Recientes" },
  { id: "personas", label: "Personas" },
];

export function buildSearchResultDataset({
  people = SEARCH_PEOPLE_RESULTS,
  news = SEARCH_NEWS_RESULTS,
} = {}) {
  const recentNews = [...news].sort(
    (firstNews, secondNews) =>
      new Date(firstNews.postedAt) - new Date(secondNews.postedAt)
  );

  return {
    top: {
      people: people.slice(0, 3),
      news,
    },
    recientes: {
      people: [],
      news: recentNews,
    },
    personas: {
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
