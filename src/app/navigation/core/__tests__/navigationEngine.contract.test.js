import { ROUTE_IDS, ROUTE_SECTION_IDS } from "../routeCatalog";
import { buildPath, parsePath, resolveRouteState } from "../navigationEngine";

describe("navigationEngine contract", () => {
  it("buildPath agrega query media solo para detalles del feed", () => {
    expect(buildPath(ROUTE_IDS.POST_DETAIL, { postId: "post-1", mediaId: "media-9" })).toBe(
      "/post/post-1?media=media-9"
    );
    expect(buildPath(ROUTE_IDS.LIST_DETAIL, { listId: "lista-1", mediaId: "media-9" })).toBe(
      "/listas/lista-1"
    );
  });

  it("parsePath respeta precedencia del catálogo en colisiones entre rutas", () => {
    expect(parsePath("/@tu_redaccion/tab/posts")).toEqual({
      routeId: ROUTE_IDS.PERFIL_TAB,
      sectionId: ROUTE_SECTION_IDS.PERFIL,
      params: { handle: "@tu_redaccion", tab: "posts" },
      canonicalPath: "/@tu_redaccion/tab/posts",
    });

    expect(parsePath("/listas/lista-1")).toEqual({
      routeId: ROUTE_IDS.LIST_DETAIL,
      sectionId: ROUTE_SECTION_IDS.LISTAS,
      params: { listId: "lista-1" },
      canonicalPath: "/listas/lista-1",
    });
  });

  it("resolveRouteState compone estado canónico para app", () => {
    expect(resolveRouteState("/post/post-55?media=hero")).toEqual({
      routeId: ROUTE_IDS.POST_DETAIL,
      sectionId: ROUTE_SECTION_IDS.HOME,
      routeKey: "feed:post:post-55",
      params: { postId: "post-55", mediaId: "hero" },
      path: "/post/post-55?media=hero",
      detailOrigin: null,
    });

    expect(resolveRouteState("/ruta-que-no-existe")).toEqual({
      routeId: null,
      sectionId: ROUTE_SECTION_IDS.HOME,
      routeKey: "home",
      params: {},
      path: "/ruta-que-no-existe",
    });
  });

  it("usa prioridad del routeCatalog para rutas compatibles por prefijo", () => {
    expect(parsePath("/foros/tab/sugeridos")?.routeId).toBe(ROUTE_IDS.FOROS_TAB);
    expect(parsePath("/foros/forum-1")?.routeId).toBe(ROUTE_IDS.FORUM_DETAIL);
  });
});
