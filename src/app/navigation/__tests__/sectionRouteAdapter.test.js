import {
  getPathFromSection,
  getRouteStateFromPath,
  getSectionFromPath,
  normalizeAppPath,
} from "../adapters/sectionRouteAdapter";
import { ROUTE_KEY_BY_SECTION, ROUTE_SECTION_IDS } from "../config/routes.config";

describe("sectionRouteAdapter", () => {
  it("normaliza la raíz hacia /home", () => {
    expect(normalizeAppPath("/")).toBe("/home");
  });

  it("resuelve rutas base por sección", () => {
    expect(getRouteStateFromPath("/foros")).toEqual({
      sectionId: ROUTE_SECTION_IDS.FOROS,
      routeKey: ROUTE_KEY_BY_SECTION[ROUTE_SECTION_IDS.FOROS],
      params: {},
      path: "/foros",
    });

    expect(getRouteStateFromPath("/listas")).toEqual({
      sectionId: ROUTE_SECTION_IDS.LISTAS,
      routeKey: ROUTE_KEY_BY_SECTION[ROUTE_SECTION_IDS.LISTAS],
      params: {},
      path: "/listas",
    });

    expect(getRouteStateFromPath("/notificaciones")).toEqual({
      sectionId: ROUTE_SECTION_IDS.NOTIFICACIONES,
      routeKey: ROUTE_KEY_BY_SECTION[ROUTE_SECTION_IDS.NOTIFICACIONES],
      params: {},
      path: "/notificaciones",
    });
  });

  it("resuelve rutas de detalle soportadas", () => {
    expect(getRouteStateFromPath("/explorar/trend/trend-99")).toEqual({
      sectionId: ROUTE_SECTION_IDS.EXPLORAR,
      routeKey: "trend-trend-99",
      params: { trendId: "trend-99" },
      path: "/explorar/trend/trend-99",
    });

    expect(getRouteStateFromPath("/@tu_redaccion/tab/posts")).toEqual({
      sectionId: ROUTE_SECTION_IDS.PERFIL,
      routeKey: "profile:@tu_redaccion",
      params: { handle: "@tu_redaccion", tab: "posts" },
      path: "/@tu_redaccion/tab/posts",
    });

    expect(getRouteStateFromPath("/foros/tab/mis-foros")).toEqual({
      sectionId: ROUTE_SECTION_IDS.FOROS,
      routeKey: ROUTE_KEY_BY_SECTION[ROUTE_SECTION_IDS.FOROS],
      params: { tab: "mis-foros" },
      path: "/foros/tab/mis-foros",
    });

    expect(getRouteStateFromPath("/historial/tab/directo")).toEqual({
      sectionId: ROUTE_SECTION_IDS.HISTORIAL,
      routeKey: ROUTE_KEY_BY_SECTION[ROUTE_SECTION_IDS.HISTORIAL],
      params: { tab: "directo" },
      path: "/historial/tab/directo",
    });

    expect(getRouteStateFromPath("/notificaciones/tab/menciones")).toEqual({
      sectionId: ROUTE_SECTION_IDS.NOTIFICACIONES,
      routeKey: ROUTE_KEY_BY_SECTION[ROUTE_SECTION_IDS.NOTIFICACIONES],
      params: { tab: "menciones" },
      path: "/notificaciones/tab/menciones",
    });

    expect(getRouteStateFromPath("/post/post-1")).toEqual({
      sectionId: ROUTE_SECTION_IDS.HOME,
      routeKey: ROUTE_KEY_BY_SECTION[ROUTE_SECTION_IDS.HOME],
      params: { postId: "post-1" },
      path: "/post/post-1",
    });


    expect(getRouteStateFromPath("/post/post-1?media=post-1-media-main")).toEqual({
      sectionId: ROUTE_SECTION_IDS.HOME,
      routeKey: ROUTE_KEY_BY_SECTION[ROUTE_SECTION_IDS.HOME],
      params: { postId: "post-1", mediaId: "post-1-media-main" },
      path: "/post/post-1?media=post-1-media-main",
    });

    expect(getRouteStateFromPath("/opinion/opinion-1")).toEqual({
      sectionId: ROUTE_SECTION_IDS.FOROS,
      routeKey: ROUTE_KEY_BY_SECTION[ROUTE_SECTION_IDS.FOROS],
      params: { opinionId: "opinion-1" },
      path: "/opinion/opinion-1",
    });

    expect(getRouteStateFromPath("/news/news-1")).toEqual({
      sectionId: ROUTE_SECTION_IDS.FOROS,
      routeKey: ROUTE_KEY_BY_SECTION[ROUTE_SECTION_IDS.FOROS],
      params: { newsId: "news-1" },
      path: "/news/news-1",
    });

    expect(getRouteStateFromPath("/foros/forum-1")).toEqual({
      sectionId: ROUTE_SECTION_IDS.FOROS,
      routeKey: ROUTE_KEY_BY_SECTION[ROUTE_SECTION_IDS.FOROS],
      params: { forumId: "forum-1" },
      path: "/foros/forum-1",
    });

    expect(getRouteStateFromPath("/listas/lista-1")).toEqual({
      sectionId: ROUTE_SECTION_IDS.LISTAS,
      routeKey: ROUTE_KEY_BY_SECTION[ROUTE_SECTION_IDS.LISTAS],
      params: { listId: "lista-1" },
      path: "/listas/lista-1",
    });
  });

  it("resuelve secciones con matchPath real para rutas dinámicas", () => {
    expect(getSectionFromPath("/@tu_redaccion/tab/likes")).toBe(ROUTE_SECTION_IDS.PERFIL);
    expect(getSectionFromPath("/explorar/trend/trend-99")).toBe(ROUTE_SECTION_IDS.EXPLORAR);
    expect(getSectionFromPath("/foros/tab/sugeridos")).toBe(ROUTE_SECTION_IDS.FOROS);
  });

  it("usa fallback para rutas desconocidas", () => {
    expect(getRouteStateFromPath("/ruta-inexistente")).toEqual({
      sectionId: ROUTE_SECTION_IDS.HOME,
      routeKey: ROUTE_KEY_BY_SECTION[ROUTE_SECTION_IDS.HOME],
      params: {},
      path: "/ruta-inexistente",
    });
  });

  it("construye la ruta de perfil para handle y tab", () => {
    const path = getPathFromSection(ROUTE_SECTION_IDS.PERFIL, {
      profileHandle: "maria",
      profileTab: "likes",
    });

    expect(path).toBe("/@maria/tab/likes");
  });


  it("hace ida y vuelta URL↔tab en secciones con tabs", () => {
    const forosPath = getPathFromSection(ROUTE_SECTION_IDS.FOROS, { tab: "mis-foros" });
    const historialPath = getPathFromSection(ROUTE_SECTION_IDS.HISTORIAL, { tab: "directo" });
    const notificationsPath = getPathFromSection(ROUTE_SECTION_IDS.NOTIFICACIONES, { tab: "menciones" });

    expect(getRouteStateFromPath(forosPath).params.tab).toBe("mis-foros");
    expect(getRouteStateFromPath(historialPath).params.tab).toBe("directo");
    expect(getRouteStateFromPath(notificationsPath).params.tab).toBe("menciones");
  });

  it("construye rutas tab para secciones navegables", () => {
    expect(getPathFromSection(ROUTE_SECTION_IDS.FOROS, { tab: "mis-foros" })).toBe(
      "/foros/tab/mis-foros"
    );
    expect(getPathFromSection(ROUTE_SECTION_IDS.HISTORIAL, { tab: "personas" })).toBe(
      "/historial/tab/personas"
    );
    expect(getPathFromSection(ROUTE_SECTION_IDS.NOTIFICACIONES, { tab: "menciones" })).toBe(
      "/notificaciones/tab/menciones"
    );
  });

  it("permite volver a la URL de sección y restaurar recurso con historial", () => {
    const resourcePath = "/post/post-77?media=post-77-media-main";
    const resourceRoute = getRouteStateFromPath(resourcePath);
    const sectionPath = getPathFromSection(resourceRoute.sectionId);

    expect(sectionPath).toBe("/home");
    expect(getRouteStateFromPath(sectionPath).params).toEqual({});
    expect(getRouteStateFromPath(resourcePath).params).toEqual({
      postId: "post-77",
      mediaId: "post-77-media-main",
    });
  });


  it("prioriza prefijos reservados frente a perfil dinámico", () => {
    expect(getRouteStateFromPath("/post/post-99")).toEqual({
      sectionId: ROUTE_SECTION_IDS.HOME,
      routeKey: ROUTE_KEY_BY_SECTION[ROUTE_SECTION_IDS.HOME],
      params: { postId: "post-99" },
      path: "/post/post-99",
    });

    expect(getSectionFromPath("/foros")).toBe(ROUTE_SECTION_IDS.FOROS);
    expect(getRouteStateFromPath("/@perfilinexistente").sectionId).toBe(ROUTE_SECTION_IDS.HOME);
  });

  it("mantiene parser fallback para rutas legacy de perfil", () => {
    expect(getRouteStateFromPath("/perfil/tu_redaccion")).toEqual({
      sectionId: ROUTE_SECTION_IDS.PERFIL,
      routeKey: "profile:@tu_redaccion",
      params: { handle: "@tu_redaccion" },
      path: "/@tu_redaccion",
    });

    expect(getRouteStateFromPath("/perfil/tu_redaccion/likes")).toEqual({
      sectionId: ROUTE_SECTION_IDS.PERFIL,
      routeKey: "profile:@tu_redaccion",
      params: { handle: "@tu_redaccion", tab: "likes" },
      path: "/@tu_redaccion/tab/likes",
    });
  });

  it("construye la ruta base de listas", () => {
    expect(getPathFromSection(ROUTE_SECTION_IDS.LISTAS)).toBe("/listas");
  });
});
