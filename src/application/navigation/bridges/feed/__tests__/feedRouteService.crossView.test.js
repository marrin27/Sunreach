import FeedRouteService from "../feedRouteService";

describe("FeedRouteService cross-view route parity", () => {
  it("same entity + same scope produces the same URL", () => {
    const scope = { handle: "radardeportivo", scopeType: "handle" };
    const builders = ["home", "history", "profile", "search"].map(() =>
      FeedRouteService.buildDetailPath({
        entityType: "news",
        entityId: "news-1",
        routeContext: scope,
      })
    );

    expect(new Set(builders).size).toBe(1);
    expect(builders[0]).toBe("/u/radardeportivo/news/news-1");
  });

  it("does not build routes without a canonical owner", () => {
    const paths = ["home", "history", "search"].map(() =>
      FeedRouteService.buildDetailPath({
        entityType: "news",
        entityId: "news-1",
      })
    );

    expect(new Set(paths).size).toBe(1);
    expect(paths[0]).toBeNull();
  });

  it("does not create routes with unregistered handles in history entities", () => {
    expect(
      FeedRouteService.buildDetailPath({
        entityType: "news",
        entityId: "historial-news-1",
        entity: { id: "historial-news-1", handle: "@Metropolitana24h" },
      })
    ).toBeNull();
  });

  it("Profile uses handle scope and ForumDetail uses forum scope", () => {
    expect(
      FeedRouteService.buildDetailPath({
        entityType: "news",
        entityId: "news-1",
        routeContext: { handle: "radardeportivo", scopeType: "handle" },
      })
    ).toBe("/u/radardeportivo/news/news-1");

    expect(
      FeedRouteService.buildDetailPath({
        entityType: "news",
        entityId: "news-1",
        routeContext: { forum: "forum-tech", scopeType: "forum" },
      })
    ).toBe("/f/forum-tech/news/news-1");
  });

  it("ListDetail and AddNewsToList preserve originPath with returnTo", () => {
    expect(FeedRouteService.appendReturnTo("/u/radardeportivo/news/news-1", "/lists/lista-1")).toBe(
      "/u/radardeportivo/news/news-1?returnTo=%2Flists%2Flista-1"
    );
    expect(FeedRouteService.appendReturnTo("/u/radardeportivo/news/news-1/photo/media-1", "/lists/lista-1")).toBe(
      "/u/radardeportivo/news/news-1/photo/media-1?returnTo=%2Flists%2Flista-1"
    );
  });

  it("build/parse roundtrip for detail paths", () => {
    const detailPath = FeedRouteService.buildDetailPath({
      entityType: "opinion",
      entityId: "opinion-1",
      routeContext: { handle: "radardeportivo", scopeType: "handle" },
    });

    expect(FeedRouteService.parseDetailPath(detailPath)).toEqual({
      type: "opinion",
      params: {
        opinionId: "opinion-1",
        publicId: "opinion-1",
        ownerSlug: "radardeportivo",
        mediaId: null,
        scope: "u",
      },
    });
  });

  it("build/parse roundtrip for media paths", () => {
    const mediaPath = FeedRouteService.buildMediaPath({
      entityType: "news",
      entityId: "news-1",
      mediaId: "media-1",
      mediaType: "video",
      routeContext: { forum: "forum-tech", scopeType: "forum" },
    });

    expect(FeedRouteService.parseMediaPath(mediaPath)).toEqual({
      type: "news",
      params: {
        newsId: "news-1",
        publicId: "news-1",
        ownerSlug: "forum-tech",
        mediaId: "media-1",
        mediaType: "video",
        scope: "f",
      },
    });
  });
});
