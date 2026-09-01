import { hydrateNews } from "../hydration";

describe("hydrateNews", () => {
  it("hydrates a news record with all required fields", () => {
    const rawNews = {
      id: "n1",
      text: "Test news",
      displayName: "Author",
      handle: "@author",
      comments: [],
    };

    const result = hydrateNews(rawNews);
    expect(result.id).toBe("n1");
    expect(result.text).toBe("Test news");
    expect(result.routeId).toBe("n1");
    expect(result.displayName).toBeTruthy();
    expect(result.handle).toBeTruthy();
  });

  it("hydrates comments recursively", () => {
    const rawNews = {
      id: "n1",
      comments: [{ id: "c1", handle: "@user", replies: [] }],
    };

    const result = hydrateNews(rawNews);
    expect(result.comments).toHaveLength(1);
    expect(result.comments[0].displayName).toBeTruthy();
  });

  it("hydrates pages when present", () => {
    const rawNews = {
      id: "n1",
      pages: [{ id: "p1", text: "Page 1", comments: [] }],
    };

    const result = hydrateNews(rawNews);
    expect(result.pages).toHaveLength(1);
    expect(result.pages[0].routeId).toBe("p1");
  });

  it("returns empty pages array when no pages", () => {
    const result = hydrateNews({ id: "n1" });
    expect(result.pages).toEqual([]);
  });

  it("derives routeId from id when routeId is absent", () => {
    const result = hydrateNews({ id: "news-1" });
    expect(result.routeId).toBe("news-1");
  });
});
