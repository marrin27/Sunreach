import PostRouteService from "../postRouteService";
import { adaptPostDocumentToUiEntity } from "@/features/posts/repositories/postDocument.repository.mock";
import { getPostRouteParts } from "@/features/posts/model/postRouteParams";
import { CANONICAL_USERS } from "@/dataSource/canonicalUsers";

const entity = {
  id: "news-1",
  handle: "@tu_redaccion",
  forum: { routeId: "forum-tech" },
};

describe("PostRouteService", () => {
  it("builds canonical post routes from container and publicId", () => {
    const userId = CANONICAL_USERS[0]._id;
    const post = adaptPostDocumentToUiEntity({
      _id: "test-1",
      publicId: "test-public-id",
      type: "news",
      authorId: userId,
      container: { type: "user", id: userId },
      text: "test",
      attachments: { links: [], media: [] },
      stats: { likes: 0, dislikes: 0, comments: 0, reposts: 0, views: 0 },
      visibility: { scope: "global" },
      status: "published",
      updatedAt: "2024-01-01T00:00:00.000Z",
      publishedAt: "2024-01-01T00:00:00.000Z",
      newsData: { tone: "", pages: [] },
      opinionData: null,
    });
    const routeParts = getPostRouteParts(post);

    expect(routeParts).toBeTruthy();
    const builtPath = PostRouteService.buildDetailPath({
      entityType: post.type,
      entityId: post.publicId,
      entity: post,
    });
    expect(builtPath).toBeTruthy();
    expect(builtPath).toMatch(/^\/u\/[^/]+\/news\/test-public-id$/);
  });

  it("uses the enriched user-container route id instead of the author's handle", () => {
    const [owner, author] = CANONICAL_USERS;
    const path = PostRouteService.buildDetailPath({
      entityType: "news",
      entityId: "post-owned-by-another-user",
      entity: {
        handle: author.handle,
        container: { type: "user", id: owner._id, routeId: owner.handle.toLowerCase() },
      },
    });

    expect(path).toBe(`/u/${owner.handle.toLowerCase()}/news/post-owned-by-another-user`);
  });

  it("builds canonical backend envelope routes without local container data", () => {
    expect(
      PostRouteService.buildDetailPath({
        entityType: "news",
        entityId: "A7x92LpQ",
        entity: {
          id: "A7x92LpQ",
          entityId: "post-1",
          publicId: "A7x92LpQ",
          type: "news",
          container: { type: "user", id: "Dailyobject" },
          createdBy: {
            handle: "@Dailyobject",
          },
        },
      })
    ).toBe("/u/Dailyobject/news/A7x92LpQ");

    expect(
      PostRouteService.buildDetailPath({
        entityType: "opinion",
        entityId: "P91xQa2",
        entity: {
          id: "P91xQa2",
          entityId: "post-2",
          publicId: "P91xQa2",
          type: "opinion",
          container: { type: "forum", id: "ciberseguridad" },
        },
      })
    ).toBe("/f/ciberseguridad/opinion/P91xQa2");
  });

  it("uses a forum title when the backend omits its route slug", () => {
    expect(
      PostRouteService.buildDetailPath({
        entityType: "news",
        entityId: "A7x92LpQ",
        entity: {
          id: "A7x92LpQ",
          publicId: "A7x92LpQ",
          type: "news",
          container: { type: "forum", id: "forum-database-id" },
          forum: { id: "forum-database-id", title: "Test Forum", routeSlug: "" },
        },
      })
    ).toBe("/f/test-forum/news/A7x92LpQ");
  });

  it("parses canonical post detail and media routes", () => {
    expect(PostRouteService.parseDetailPath("/u/mario/news/A7x92LpQ")).toEqual({
      type: "news",
      params: {
        newsId: "A7x92LpQ",
        publicId: "A7x92LpQ",
        ownerSlug: "mario",
        mediaId: null,
        scope: "u",
        commentId: null,
      },
    });

    expect(PostRouteService.parseMediaPath("/f/ciberseguridad/opinion/P91xQa2/photo/m1")).toEqual({
      type: "opinion",
      params: {
        opinionId: "P91xQa2",
        publicId: "P91xQa2",
        ownerSlug: "ciberseguridad",
        mediaId: "m1",
        mediaType: "photo",
        scope: "f",
        commentId: null,
      },
    });
  });

  it("produces the same URL for the same entity and scope regardless of origin", () => {
    const scope = { handle: "@tu_redaccion", forum: "forum-tech", scopeType: "handle" };
    const origins = ["home", "profile", "forum", "history", "explore"];

    const paths = origins.map(() =>
      PostRouteService.buildDetailPath({
        entityType: "news",
        entityId: entity.id,
        routeContext: scope,
      })
    );

    expect(new Set(paths).size).toBe(1);
    expect(paths[0]).toBe("/u/tu_redaccion/news/news-1");
  });

  it("handles build/parse roundtrip for detail paths", () => {
    const path = PostRouteService.buildDetailPath({
      entityType: "opinion",
      entityId: "op-1",
      routeContext: { forum: "forum-tech", scopeType: "forum" },
    });

    expect(path).toBe("/f/forum-tech/opinion/op-1");
    expect(PostRouteService.parseDetailPath(path)).toEqual({
      type: "opinion",
      params: {
        opinionId: "op-1",
        publicId: "op-1",
        ownerSlug: "forum-tech",
        mediaId: null,
        scope: "f",
        commentId: null,
      },
    });
  });

  it("handles build/parse roundtrip for media paths", () => {
    const path = PostRouteService.buildMediaPath({
      entityType: "news",
      entityId: "news-1",
      mediaId: "media-1",
      mediaType: "video",
      routeContext: { handle: "@tu_redaccion", scopeType: "handle" },
    });

    expect(path).toBe("/u/tu_redaccion/news/news-1/video/media-1");
    expect(PostRouteService.parseMediaPath(path)).toEqual({
      type: "news",
      params: {
        newsId: "news-1",
        publicId: "news-1",
        ownerSlug: "tu_redaccion",
        mediaId: "media-1",
        mediaType: "video",
        scope: "u",
        commentId: null,
      },
    });
  });

  it("works correctly for forum, profile, and global scoped routes", () => {
    expect(
      PostRouteService.buildDetailPath({
        entityType: "news",
        entityId: "news-1",
        routeContext: { forum: "forum-tech", scopeType: "forum" },
      })
    ).toBe("/f/forum-tech/news/news-1");

    expect(
      PostRouteService.buildDetailPath({
        entityType: "news",
        entityId: "news-1",
        routeContext: { handle: "@tu_redaccion", scopeType: "handle" },
      })
    ).toBe("/u/tu_redaccion/news/news-1");

    expect(
      PostRouteService.buildDetailPath({
        entityType: "news",
        entityId: "news-1",
      })
    ).toBeNull();
  });

  it("preserves returnTo correctly", () => {
    expect(PostRouteService.appendReturnTo("/u/tu_redaccion/news/news-1", "/history/tabs/news")).toBe(
      "/u/tu_redaccion/news/news-1?returnTo=%2Fhistory%2Ftabs%2Fnews"
    );
    expect(PostRouteService.resolveReturnTo("//evil.example", "/home")).toBe("/home");
  });

  it("prioritizes forum in deriveScope when forumOnly is true", () => {
    expect(
      PostRouteService.deriveScope({
        entityType: "news",
        entity: {
          handle: "@autora",
          container: { type: "forum", id: "forum-tech" },
        },
      })
    ).toEqual({
      forum: "forum-tech",
      handle: "@autora",
      scopeType: "forum",
      ownerSlug: "forum-tech",
    });
  });

  it("uses a forum route slug instead of the forum database ID", () => {
    expect(
      PostRouteService.buildDetailPath({
        entityType: "news",
        entityId: "forum-news-1",
        entity: {
          container: { type: "forum", id: "forum-database-id" },
          forumId: "forum-database-id",
          forum: {
            id: "forum-database-id",
            routeId: "community+sports",
          },
        },
      })
    ).toBe("/f/community+sports/news/forum-news-1");
  });

  it("overrides self-derived scope when an explicit routeContext is provided (regression)", () => {
    const entityWithOwnScope = {
      id: "news-77",
      handle: "@tu_redaccion",
      forum: { routeId: "forum-tech" },
    };

    expect(
      PostRouteService.buildDetailPath({
        entityType: "news",
        entityId: "news-77",
        entity: entityWithOwnScope,
        routeContext: { forum: "forum-alertas", scopeType: "forum" },
      })
    ).toBe("/f/forum-alertas/news/news-77");
  });

  it("applies explicit routeContext override to buildMediaPath as well (regression)", () => {
    expect(
      PostRouteService.buildMediaPath({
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