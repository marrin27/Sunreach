import {
  buildSearchResultDataset,
  getSearchActiveSections,
  getSearchTabCounters,
  selectSearchTabResultSet,
} from "../SearchResults.selectors";

describe("SearchResults.selectors", () => {
  it("devuelve dataset por tab para top, recientes y personas", () => {
    const people = [
      { id: "person-1", postedAt: "2025-01-01T10:00:00.000Z" },
      { id: "person-2", postedAt: "2025-01-01T11:00:00.000Z" },
      { id: "person-3", postedAt: "2025-01-01T12:00:00.000Z" },
      { id: "person-4", postedAt: "2025-01-01T13:00:00.000Z" },
    ];
    const news = [
      { id: "news-1", postedAt: "2025-01-01T11:00:00.000Z" },
      { id: "news-2", postedAt: "2025-01-01T09:00:00.000Z" },
      { id: "news-3", postedAt: "2025-01-01T12:00:00.000Z" },
    ];

    const dataset = buildSearchResultDataset({ people, news });

    expect(dataset.top.people).toHaveLength(3);
    expect(dataset.top.news).toEqual(news);
    expect(dataset.recientes.people).toEqual([]);
    expect(dataset.recientes.news.map((news) => news.id)).toEqual([
      "news-2",
      "news-1",
      "news-3",
    ]);
    expect(dataset.personas.people).toEqual(people);
    expect(dataset.personas.news).toEqual([]);
  });

  it("limita el dataset activo por tab según maxNews", () => {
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

  it("calcula contadores por tab", () => {
    const dataset = {
      top: { people: [{ id: "p-1" }], news: [{ id: "news-1" }, { id: "news-2" }] },
      recientes: { people: [], news: [{ id: "news-3" }] },
      personas: { people: [{ id: "p-2" }, { id: "p-3" }], news: [] },
    };

    const counters = getSearchTabCounters(dataset);

    expect(counters).toEqual({
      top: { people: 1, news: 2 },
      recientes: { people: 0, news: 1 },
      personas: { people: 2, news: 0 },
    });
  });

  it("resuelve secciones activas y estado vacío", () => {
    const peopleOnlySections = getSearchActiveSections({
      activeTab: "personas",
      resultSet: { people: [{ id: "p-1" }], news: [] },
    });
    expect(peopleOnlySections.showPeopleSection).toBe(true);
    expect(peopleOnlySections.showNewsSection).toBe(false);
    expect(peopleOnlySections.isEmpty).toBe(false);

    const newsOnlySections = getSearchActiveSections({
      activeTab: "recientes",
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
