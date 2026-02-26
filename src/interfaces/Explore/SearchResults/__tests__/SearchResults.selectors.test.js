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
    const posts = [
      { id: "post-1", postedAt: "2025-01-01T11:00:00.000Z" },
      { id: "post-2", postedAt: "2025-01-01T09:00:00.000Z" },
      { id: "post-3", postedAt: "2025-01-01T12:00:00.000Z" },
    ];

    const dataset = buildSearchResultDataset({ people, posts });

    expect(dataset.top.people).toHaveLength(3);
    expect(dataset.top.posts).toEqual(posts);
    expect(dataset.recientes.people).toEqual([]);
    expect(dataset.recientes.posts.map((post) => post.id)).toEqual([
      "post-2",
      "post-1",
      "post-3",
    ]);
    expect(dataset.personas.people).toEqual(people);
    expect(dataset.personas.posts).toEqual([]);
  });

  it("limita el dataset activo por tab según maxPosts", () => {
    const dataset = {
      top: {
        people: [{ id: "person-1" }],
        posts: [{ id: "post-1" }, { id: "post-2" }, { id: "post-3" }],
      },
    };

    const resultSet = selectSearchTabResultSet({
      activeTab: "top",
      dataset,
      maxPosts: 2,
    });

    expect(resultSet.people).toHaveLength(1);
    expect(resultSet.posts).toHaveLength(2);
    expect(resultSet.posts.map((post) => post.id)).toEqual(["post-1", "post-2"]);
  });

  it("calcula contadores por tab", () => {
    const dataset = {
      top: { people: [{ id: "p-1" }], posts: [{ id: "post-1" }, { id: "post-2" }] },
      recientes: { people: [], posts: [{ id: "post-3" }] },
      personas: { people: [{ id: "p-2" }, { id: "p-3" }], posts: [] },
    };

    const counters = getSearchTabCounters(dataset);

    expect(counters).toEqual({
      top: { people: 1, posts: 2 },
      recientes: { people: 0, posts: 1 },
      personas: { people: 2, posts: 0 },
    });
  });

  it("resuelve secciones activas y estado vacío", () => {
    const peopleOnlySections = getSearchActiveSections({
      activeTab: "personas",
      resultSet: { people: [{ id: "p-1" }], posts: [] },
    });
    expect(peopleOnlySections.showPeopleSection).toBe(true);
    expect(peopleOnlySections.showPostsSection).toBe(false);
    expect(peopleOnlySections.isEmpty).toBe(false);

    const postsOnlySections = getSearchActiveSections({
      activeTab: "recientes",
      resultSet: { people: [{ id: "p-1" }], posts: [{ id: "post-1" }] },
    });
    expect(postsOnlySections.showPeopleSection).toBe(false);
    expect(postsOnlySections.showPostsSection).toBe(true);

    const emptySections = getSearchActiveSections({
      activeTab: "top",
      resultSet: { people: [], posts: [] },
    });
    expect(emptySections.isEmpty).toBe(true);
    expect(emptySections.sections).toEqual([]);
  });
});
