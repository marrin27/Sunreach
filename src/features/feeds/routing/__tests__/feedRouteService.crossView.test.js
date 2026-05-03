import FeedRouteService from "../feedRouteService";

describe("FeedRouteService cross-view route parity", () => {
  it("misma entidad + mismo scope produce la misma URL", () => {
    const scope = { handle: "radardeportivo", scopeType: "handle" };
    const builders = ["home", "history", "profile", "search"].map(() =>
      FeedRouteService.buildDetailPath({
        entityType: "news",
        entityId: "news-1",
        routeContext: scope,
      })
    );

    expect(new Set(builders).size).toBe(1);
    expect(builders[0]).toBe("/@radardeportivo/news/news-1");
  });

  it("misma entidad global desde Home/History/Search mantiene estructura consistente", () => {
    const paths = ["home", "history", "search"].map(() =>
      FeedRouteService.buildDetailPath({
        entityType: "news",
        entityId: "news-1",
      })
    );

    expect(new Set(paths).size).toBe(1);
    expect(paths[0]).toBe("/news/news-1");
  });

  it("no crea scope de perfil con handles no registrados en entidades de historial", () => {
    expect(
      FeedRouteService.buildDetailPath({
        entityType: "news",
        entityId: "historial-news-1",
        entity: { id: "historial-news-1", handle: "@Metropolitana24h" },
      })
    ).toBe("/news/historial-news-1");
  });

  it("Profile usa scope de handle y ForumDetail usa scope de foro", () => {
    expect(
      FeedRouteService.buildDetailPath({
        entityType: "news",
        entityId: "news-1",
        routeContext: { handle: "radardeportivo", scopeType: "handle" },
      })
    ).toBe("/@radardeportivo/news/news-1");

    expect(
      FeedRouteService.buildDetailPath({
        entityType: "news",
        entityId: "news-1",
        routeContext: { forum: "foro-tech", scopeType: "forum" },
      })
    ).toBe("/foro-tech/news/news-1");
  });

  it("ListDetail y AddNewsToList conservan originPath con returnTo", () => {
    expect(FeedRouteService.appendReturnTo("/news/news-1", "/lists/lista-1")).toBe(
      "/news/news-1?returnTo=%2Flists%2Flista-1"
    );
    expect(FeedRouteService.appendReturnTo("/news/news-1/photo/media-1", "/lists/lista-1")).toBe(
      "/news/news-1/photo/media-1?returnTo=%2Flists%2Flista-1"
    );
  });

  it("build/parse roundtrip para detalle", () => {
    const detailPath = FeedRouteService.buildDetailPath({
      entityType: "opinion",
      entityId: "opinion-1",
      routeContext: { handle: "radardeportivo", scopeType: "handle" },
    });

    expect(FeedRouteService.parseDetailPath(detailPath)).toEqual({
      type: "opinion",
      params: {
        opinionId: "opinion-1",
        mediaId: null,
        scope: "@radardeportivo",
      },
    });
  });

  it("build/parse roundtrip para media", () => {
    const mediaPath = FeedRouteService.buildMediaPath({
      entityType: "news",
      entityId: "news-1",
      mediaId: "media-1",
      mediaType: "video",
      routeContext: { forum: "foro-tech", scopeType: "forum" },
    });

    expect(FeedRouteService.parseMediaPath(mediaPath)).toEqual({
      type: "news",
      params: {
        newsId: "news-1",
        mediaId: "media-1",
        mediaType: "video",
        scope: "foro-tech",
      },
    });
  });
});
