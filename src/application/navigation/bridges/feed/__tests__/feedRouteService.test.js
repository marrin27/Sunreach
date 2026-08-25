import FeedRouteService from "../feedRouteService";
import { listFeedDocuments } from "@/features/feeds/repositories/feedDocument.repository.mock";
import { getFeedRouteParts } from "@/features/feeds/model/feedRouteParams";

const entity = {
  id: "news-1",
  handle: "@tu_redaccion",
  forum: { routeId: "forum-tech" },
};

describe("FeedRouteService", () => {
  it("builds canonical feed routes from container and publicId", () => {
    const feed = listFeedDocuments().find((item) => item.type === "news" && item.container?.type === "user");
    const routeParts = getFeedRouteParts(feed);

    expect(routeParts).toBeTruthy();
    expect(
      FeedRouteService.buildDetailPath({
        entityType: feed.type,
        entityId: feed.publicId,
        entity: feed,
      })
    ).toBe(`/${routeParts.scope}/${routeParts.ownerSlug}/${routeParts.feedType}/${routeParts.publicId}`);
  });

  it("builds canonical backend envelope routes without local container data", () => {
    expect(
      FeedRouteService.buildDetailPath({
        entityType: "news",
        entityId: "feed-1",
        entity: {
          id: "A7x92LpQ",
          entityId: "feed-1",
          publicId: "A7x92LpQ",
          type: "news",
          createdBy: {
            handle: "@BilbaoVigilante",
          },
        },
      })
    ).toBe("/u/bilbaovigilante/news/A7x92LpQ");

    expect(
      FeedRouteService.buildDetailPath({
        entityType: "opinion",
        entityId: "feed-2",
        entity: {
          id: "P91xQa2",
          entityId: "feed-2",
          publicId: "P91xQa2",
          type: "opinion",
          forum: {
            routeSlug: "ciberseguridad",
          },
        },
      })
    ).toBe("/f/ciberseguridad/opinion/P91xQa2");
  });

  it("parses canonical feed detail and media routes", () => {
    expect(FeedRouteService.parseDetailPath("/u/mario/news/A7x92LpQ")).toEqual({
      type: "news",
      params: {
        newsId: "A7x92LpQ",
        publicId: "A7x92LpQ",
        ownerSlug: "mario",
        mediaId: null,
        scope: "u",
      },
    });

    expect(FeedRouteService.parseMediaPath("/f/ciberseguridad/opinion/P91xQa2/photo/m1")).toEqual({
      type: "opinion",
      params: {
        opinionId: "P91xQa2",
        publicId: "P91xQa2",
        ownerSlug: "ciberseguridad",
        mediaId: "m1",
        mediaType: "photo",
        scope: "f",
      },
    });
  });

  it("produces the same URL for the same entity and scope regardless of origin", () => {
    const scope = { handle: "@tu_redaccion", forum: "forum-tech", scopeType: "handle" };
    const origins = ["home", "profile", "forum", "history", "explore"];

    const paths = origins.map(() =>
      FeedRouteService.buildDetailPath({
        entityType: "news",
        entityId: entity.id,
        routeContext: scope,
      })
    );

    expect(new Set(paths).size).toBe(1);
    expect(paths[0]).toBe("/u/tu_redaccion/news/news-1");
  });

  it("handles build/parse roundtrip for detail paths", () => {
    const path = FeedRouteService.buildDetailPath({
      entityType: "opinion",
      entityId: "op-1",
      routeContext: { forum: "forum-tech", scopeType: "forum" },
    });

    expect(path).toBe("/f/forum-tech/opinion/op-1");
    expect(FeedRouteService.parseDetailPath(path)).toEqual({
      type: "opinion",
      params: {
        opinionId: "op-1",
        publicId: "op-1",
        ownerSlug: "forum-tech",
        mediaId: null,
        scope: "f",
      },
    });
  });

  it("handles build/parse roundtrip for media paths", () => {
    const path = FeedRouteService.buildMediaPath({
      entityType: "news",
      entityId: "news-1",
      mediaId: "media-1",
      mediaType: "video",
      routeContext: { handle: "@tu_redaccion", scopeType: "handle" },
    });

    expect(path).toBe("/u/tu_redaccion/news/news-1/video/media-1");
    expect(FeedRouteService.parseMediaPath(path)).toEqual({
      type: "news",
      params: {
        newsId: "news-1",
        publicId: "news-1",
        ownerSlug: "tu_redaccion",
        mediaId: "media-1",
        mediaType: "video",
        scope: "u",
      },
    });
  });

  it("works correctly for forum, profile, and global scoped routes", () => {
    expect(
      FeedRouteService.buildDetailPath({
        entityType: "news",
        entityId: "news-1",
        routeContext: { forum: "forum-tech", scopeType: "forum" },
      })
    ).toBe("/f/forum-tech/news/news-1");

    expect(
      FeedRouteService.buildDetailPath({
        entityType: "news",
        entityId: "news-1",
        routeContext: { handle: "@tu_redaccion", scopeType: "handle" },
      })
    ).toBe("/u/tu_redaccion/news/news-1");

    expect(
      FeedRouteService.buildDetailPath({
        entityType: "news",
        entityId: "news-1",
      })
    ).toBeNull();
  });

  it("preserves returnTo correctly", () => {
    expect(FeedRouteService.appendReturnTo("/u/tu_redaccion/news/news-1", "/history/tabs/news")).toBe(
      "/u/tu_redaccion/news/news-1?returnTo=%2Fhistory%2Ftabs%2Fnews"
    );
    expect(FeedRouteService.resolveReturnTo("//evil.example", "/home")).toBe("/home");
  });

  it("prioritizes forum in deriveScope when forumOnly is true", () => {
    expect(
      FeedRouteService.deriveScope({
        entityType: "news",
        entity: {
          handle: "@autora",
          forum: { routeId: "forum-tech" },
          forumOnly: true,
        },
      })
    ).toEqual({
      forum: "forum-tech",
      handle: "@autora",
      scopeType: "forum",
    });
  });

  it("overrides self-derived scope when an explicit routeContext is provided (regression)", () => {
    const entityWithOwnScope = {
      id: "news-77",
      handle: "@tu_redaccion",
      forum: { routeId: "forum-tech" },
    };

    expect(
      FeedRouteService.buildDetailPath({
        entityType: "news",
        entityId: "news-77",
        entity: entityWithOwnScope,
        routeContext: { forum: "forum-alertas", scopeType: "forum" },
      })
    ).toBe("/f/forum-alertas/news/news-77");
  });

  it("applies explicit routeContext override to buildMediaPath as well (regression)", () => {
    expect(
      FeedRouteService.buildMediaPath({
        entityType: "news",
        entityId: "news-78",
        mediaId: "media-1",
        mediaType: "photo",
        entity: { id: "news-78", handle: "@tu_redaccion" },
        routeContext: { forum: "forum-alertas", scopeType: "forum" },
      })
    ).toBe("/f/forum-alertas/news/news-78/photo/media-1");
  });
});