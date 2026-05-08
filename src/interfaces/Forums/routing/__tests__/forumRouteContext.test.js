import { resolveForumRouteContext } from "../forumRouteContext";

describe("forumRouteContext", () => {
  it("prioriza el foro activo para conservar el scope de ForumDetail", () => {
    expect(
      resolveForumRouteContext({
        activeForum: { id: "foro-activo", routeId: "foro-activo-route" },
        entity: { id: "news-1", forumId: "foro-tech" },
      })
    ).toEqual({
      forum: "foro-activo-route",
      scopeType: "forum",
    });
  });

  it("resuelve el scope desde la entidad cuando no hay foro activo", () => {
    expect(
      resolveForumRouteContext({
        entity: { id: "news-1", forumId: "alertas-urbanas-en-tiempo-real" },
      })
    ).toEqual({
      forum: "alertas+urbanas+en+tiempo+real",
      scopeType: "forum",
    });
  });

  it("devuelve null si no puede resolver foro", () => {
    expect(resolveForumRouteContext({ entity: { id: "news-1" } })).toBeNull();
  });
});
