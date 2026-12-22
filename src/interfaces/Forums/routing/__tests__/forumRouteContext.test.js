import { resolveForumRouteContext } from "../forumRouteContext";

jest.mock("@/features/forums/repositories", () => ({
  getForumById: jest.fn((id) =>
    id === "alertas-urbanas-en-tiempo-real"
      ? { id, routeId: "real-time-urban-alerts" }
      : null
  ),
}));

describe("forumRouteContext", () => {
  it("prioritizes the active forum to preserve the ForumDetail scope", () => {
    expect(
      resolveForumRouteContext({
        activeForum: { id: "forum-activo", routeId: "forum-activo-route" },
        entity: { id: "news-1", forumId: "forum-tech" },
      })
    ).toEqual({
      forum: "forum-activo-route",
      scopeType: "forum",
    });
  });

  it("resolves the scope from the entity when there is no active forum", () => {
    expect(
      resolveForumRouteContext({
        entity: { id: "news-1", forumId: "alertas-urbanas-en-tiempo-real" },
      })
    ).toEqual({
      forum: "real-time-urban-alerts",
      scopeType: "forum",
    });
  });

  it("returns null if it cannot resolve forum", () => {
    expect(resolveForumRouteContext({ entity: { id: "news-1" } })).toBeNull();
  });
});
