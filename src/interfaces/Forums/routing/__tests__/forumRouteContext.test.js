import { resolveForumRouteContext } from "../forumRouteContext";

describe("forumRouteContext", () => {
  it("prioriza el forum activo para conservar el scope de ForumDetail", () => {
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

  it("resuelve el scope desde la entidad cuando no hay forum activo", () => {
    expect(
      resolveForumRouteContext({
        entity: { id: "news-1", forumId: "alertas-urbanas-en-tiempo-real" },
      })
    ).toEqual({
      forum: "alertas+urbanas+en+tiempo+real",
      scopeType: "forum",
    });
  });

  it("devuelve null si no puede resolver forum", () => {
    expect(resolveForumRouteContext({ entity: { id: "news-1" } })).toBeNull();
  });
});
