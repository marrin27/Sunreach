import { SEARCH_PEOPLE_RESULTS, SEARCH_POST_RESULTS } from "../../../shared/repositories/searchRepository";

export const searchResultTabs = [
  { id: "top", label: "Top" },
  { id: "recientes", label: "Recientes" },
  { id: "personas", label: "Personas" },
];

export function buildSearchResultDataset({
  people = SEARCH_PEOPLE_RESULTS,
  posts = SEARCH_POST_RESULTS,
} = {}) {
  const recentPosts = [...posts].sort(
    (firstPost, secondPost) =>
      new Date(firstPost.postedAt) - new Date(secondPost.postedAt)
  );

  return {
    top: {
      people: people.slice(0, 3),
      posts,
    },
    recientes: {
      people: [],
      posts: recentPosts,
    },
    personas: {
      people,
      posts: [],
    },
  };
}

export function selectSearchTabResultSet({
  activeTab,
  dataset,
  maxPosts,
}) {
  const sourceSet = dataset[activeTab] ?? dataset.top ?? { people: [], posts: [] };

  return {
    people: sourceSet.people ?? [],
    posts:
      typeof maxPosts === "number"
        ? (sourceSet.posts ?? []).slice(0, maxPosts)
        : sourceSet.posts ?? [],
  };
}

export function getSearchTabCounters(dataset) {
  return searchResultTabs.reduce((counters, tab) => {
    const tabDataset = dataset[tab.id] ?? { people: [], posts: [] };

    counters[tab.id] = {
      people: (tabDataset.people ?? []).length,
      posts: (tabDataset.posts ?? []).length,
    };

    return counters;
  }, {});
}

export function getSearchActiveSections({ activeTab, resultSet }) {
  const hasPeopleResults = (resultSet.people ?? []).length > 0;
  const hasPostResults = (resultSet.posts ?? []).length > 0;

  const showPeopleSection =
    (activeTab === "top" || activeTab === "personas") && hasPeopleResults;
  const showPostsSection = hasPostResults;

  const sections = [];
  if (showPeopleSection) {
    sections.push("people");
  }
  if (showPostsSection) {
    sections.push("posts");
  }

  return {
    hasPeopleResults,
    hasPostResults,
    showPeopleSection,
    showPostsSection,
    sections,
    isEmpty: sections.length === 0,
  };
}
