import { buildForumGroupedItems } from "../forums.content";

describe("buildForumGroupedItems", () => {
  const buildItems = (count) =>
    Array.from({ length: count }, (_, index) => ({
      id: `item-${index}`,
      forumOnly: index % 2 === 0,
    }));
  const baseConfig = {
    idPrefix: "forum-news",
    getGroupTitle: (item) => `title-${item.id}`,
    countKey: "newsCount",
    itemsKey: "news",
  };

  it("splits the items into chunks of the requested size", () => {
    const groups = buildForumGroupedItems({ ...baseConfig, items: buildItems(5), groupSize: 2 });

    expect(groups.map((group) => group.newsCount)).toEqual([2, 2, 1]);
    expect(groups.map((group) => group.id)).toEqual(["forum-news-0", "forum-news-1", "forum-news-2"]);
    expect(groups[0].title).toBe("title-item-0");
  });

  it("passes a single item, never a chunk, to the predicate", () => {
    const items = buildItems(3);
    const forumOnlyCheck = jest.fn(() => true);

    buildForumGroupedItems({ ...baseConfig, items, groupSize: 2, forumOnlyCheck });

    expect(forumOnlyCheck).toHaveBeenCalledTimes(3);
    forumOnlyCheck.mock.calls.forEach(([candidate], index) => {
      expect(Array.isArray(candidate)).toBe(false);
      expect(candidate).toBe(items[index]);
    });
  });

  it("keeps only the items accepted by the predicate", () => {
    const groups = buildForumGroupedItems({
      ...baseConfig,
      items: buildItems(4),
      groupSize: 5,
      forumOnlyCheck: (item) => item.forumOnly,
    });

    expect(groups).toHaveLength(1);
    expect(groups[0].news.map((item) => item.id)).toEqual(["item-0", "item-2"]);
  });

  it("returns no groups for an empty list", () => {
    expect(buildForumGroupedItems({ ...baseConfig, items: [], groupSize: 2 })).toEqual([]);
  });
});
