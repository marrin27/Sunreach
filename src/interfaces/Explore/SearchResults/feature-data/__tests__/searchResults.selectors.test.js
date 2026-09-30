import {
  buildSearchResultDataset,
  getSearchActiveSections,
  getSearchTabCounters,
  selectSearchTabResultSet,
} from "../searchResults.selectors";

describe("SearchResults.selectors", () => {
  it("returns dataset by tab for top, recent and people", () => {
    const people = [
      { id: "person-1", publishedAt: "2025-01-01T10:00:00.000Z" },
      { id: "person-2", publishedAt: "2025-01-01T11:00:00.000Z" },
      { id: "person-3", publishedAt: "2025-01-01T12:00:00.000Z" },
      { id: "person-4", publishedAt: "2025-01-01T13:00:00.000Z" },
    ];
    const news = [
      { id: "news-1", publishedAt: "2025-01-01T11:00:00.000Z" },
      { id: "news-2", publishedAt: "2025-01-01T09:00:00.000Z" },
      { id: "news-3", publishedAt: "2025-01-01T12:00:00.000Z" },
    ];

    const dataset = buildSearchResultDataset({ people, news });

    expect(dataset.top.people).toHaveLength(3);
    expect(dataset.top.news).toEqual(news);
    expect(dataset.recent.people).toEqual([]);
    expect(dataset.recent.news.map((news) => news.id)).toEqual([
      "news-3",
      "news-1",
      "news-2",
    ]);
    expect(dataset.people.people).toEqual(people);
    expect(dataset.people.news).toEqual([]);
  });

  it("limits active dataset by tab according to maxNews", () => {
    const dataset = {
      top: {
        people: [{ id: "person-1" }],
        news: [{ id: "news-1" }, { id: "news-2" }, { id: "news-3" }],
      },
    };

    const resultSet = selectSearchTabResultSet({
      activeTab: "top",
      dataset,
      maxNews: 2,
    });

    expect(resultSet.people).toHaveLength(1);
    expect(resultSet.news).toHaveLength(2);
    expect(resultSet.news.map((news) => news.id)).toEqual(["news-1", "news-2"]);
  });

  it("calculates counters by tab", () => {
    const dataset = {
      top: { people: [{ id: "p-1" }], news: [{ id: "news-1" }, { id: "news-2" }] },
      recent: { people: [], news: [{ id: "news-3" }] },
      people: { people: [{ id: "p-2" }, { id: "p-3" }], news: [] },
    };

    const counters = getSearchTabCounters(dataset);

    expect(counters).toEqual({
      top: { people: 1, news: 2 },
      recent: { people: 0, news: 1 },
      people: { people: 2, news: 0 },
    });
  });

  it("resolves active sections and empty state", () => {
    const peopleOnlySections = getSearchActiveSections({
      activeTab: "people",
      resultSet: { people: [{ id: "p-1" }], news: [] },
    });
    expect(peopleOnlySections.showPeopleSection).toBe(true);
    expect(peopleOnlySections.showNewsSection).toBe(false);
    expect(peopleOnlySections.isEmpty).toBe(false);

    const newsOnlySections = getSearchActiveSections({
      activeTab: "recent",
      resultSet: { people: [{ id: "p-1" }], news: [{ id: "news-1" }] },
    });
    expect(newsOnlySections.showPeopleSection).toBe(false);
    expect(newsOnlySections.showNewsSection).toBe(true);

    const emptySections = getSearchActiveSections({
      activeTab: "top",
      resultSet: { people: [], news: [] },
    });
    expect(emptySections.isEmpty).toBe(true);
    expect(emptySections.sections).toEqual([]);
  });
});
