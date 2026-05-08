import FeedRouteService from "../feedRouteService";

const entity = {
  id: "news-1",
  handle: "@tu_redaccion",
  forum: { routeId: "foro-tech" },
};

describe("FeedRouteService", () => {
  it("misma entidad + mismo scope produce la misma URL desde cualquier origen", () => {
    const scope = { handle: "@tu_redaccion", forum: "foro-tech", scopeType: "handle" };
    const origins = ["home", "profile", "forum", "history", "explore"];

    const paths = origins.map(() =>
      FeedRouteService.buildDetailPath({
        entityType: "news",
        entityId: entity.id,
        routeContext: scope,
      })
    );

    expect(new Set(paths).size).toBe(1);
    expect(paths[0]).toBe("/@tu_redaccion/news/news-1");
  });

  it("build/parse roundtrip para detalle", () => {
    const path = FeedRouteService.buildDetailPath({
      entityType: "opinion",
      entityId: "op-1",
      routeContext: { forum: "foro-tech", scopeType: "forum" },
    });

    expect(path).toBe("/foro-tech/opinion/op-1");
    expect(FeedRouteService.parseDetailPath(path)).toEqual({
      type: "opinion",
      params: {
        opinionId: "op-1",
        mediaId: null,
        scope: "foro-tech",
      },
    });
  });

  it("build/parse roundtrip para media", () => {
    const path = FeedRouteService.buildMediaPath({
      entityType: "news",
      entityId: "news-1",
      mediaId: "media-1",
      mediaType: "video",
      routeContext: { handle: "@tu_redaccion", scopeType: "handle" },
    });

    expect(path).toBe("/@tu_redaccion/news/news-1/video/media-1");
    expect(FeedRouteService.parseMediaPath(path)).toEqual({
      type: "news",
      params: {
        newsId: "news-1",
        mediaId: "media-1",
        mediaType: "video",
        scope: "@tu_redaccion",
      },
    });
  });

  it("scoped routes funcionan para foro, perfil y global", () => {
    expect(
      FeedRouteService.buildDetailPath({
        entityType: "news",
        entityId: "news-1",
        routeContext: { forum: "foro-tech", scopeType: "forum" },
      })
    ).toBe("/foro-tech/news/news-1");

    expect(
      FeedRouteService.buildDetailPath({
        entityType: "news",
        entityId: "news-1",
        routeContext: { handle: "@tu_redaccion", scopeType: "handle" },
      })
    ).toBe("/@tu_redaccion/news/news-1");

    expect(
      FeedRouteService.buildDetailPath({
        entityType: "news",
        entityId: "news-1",
      })
    ).toBe("/news/news-1");
  });

  it("returnTo se conserva correctamente", () => {
    expect(FeedRouteService.appendReturnTo("/news/news-1", "/history/tabs/news")).toBe(
      "/news/news-1?returnTo=%2Fhistory%2Ftabs%2Fnews"
    );
    expect(FeedRouteService.resolveReturnTo("//evil.example", "/home")).toBe("/home");
  });

  it("deriveScope prioriza foro cuando forumOnly es true", () => {
    expect(
      FeedRouteService.deriveScope({
        entityType: "news",
        entity: {
          handle: "@autora",
          forum: { routeId: "foro-tech" },
          forumOnly: true,
        },
      })
    ).toEqual({
      forum: "foro-tech",
      handle: "@autora",
      scopeType: "forum",
    });
  });
});
