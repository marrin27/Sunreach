import resolveActiveSection from "../resolveActiveSection";

describe("resolveActiveSection for post routes", () => {
  it("preserves the originating section on forum-scoped post detail and media routes", () => {
    const navigationContext = { returnTo: "/explore/trend/news-topic" };

    expect(
      resolveActiveSection({
        pathname: "/f/Gridsandbar/news/post-1",
        navigationContext,
      })
    ).toBe("explore");
    expect(
      resolveActiveSection({
        pathname: "/f/Gridsandbar/news/post-1/image/post-1-media-main",
        navigationContext,
      })
    ).toBe("explore");
  });

  it("does not mark Forums for a direct forum post route with no origin", () => {
    expect(resolveActiveSection({ pathname: "/f/Gridsandbar/news/post-1" })).toBe("");
  });

  it("uses navigation state when no return path is present", () => {
    expect(
      resolveActiveSection({
        pathname: "/f/Gridsandbar/news/post-1",
        state: { detailOrigin: { originPath: "/history/tabs/news" } },
      })
    ).toBe("history");
  });
});
