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
      detailOrigin: null,
    });

    expect(getRouteStateFromPath("/@tu_redaccion/tab/posts")).toEqual({
      sectionId: ROUTE_SECTION_IDS.PERFIL,
      routeKey: "profile:@tu_redaccion",
      params: { handle: "@tu_redaccion", tab: "posts" },
      path: "/@tu_redaccion/tab/posts",
      detailOrigin: null,
    });

    expect(getRouteStateFromPath("/post/post-1")).toEqual({
      sectionId: ROUTE_SECTION_IDS.HOME,
      routeKey: ROUTE_KEY_BY_SECTION[ROUTE_SECTION_IDS.HOME],
      params: { postId: "post-1" },
      path: "/post/post-1",
      detailOrigin: null,
    });

    expect(getRouteStateFromPath("/post/post-1?media=post-1-media-main")).toEqual({
      sectionId: ROUTE_SECTION_IDS.HOME,
      routeKey: ROUTE_KEY_BY_SECTION[ROUTE_SECTION_IDS.HOME],
      params: { postId: "post-1", mediaId: "post-1-media-main" },
      path: "/post/post-1?media=post-1-media-main",
      detailOrigin: null,
    });

    expect(getRouteStateFromPath("/opinion/opinion-1")).toEqual({
      sectionId: ROUTE_SECTION_IDS.FOROS,
      routeKey: ROUTE_KEY_BY_SECTION[ROUTE_SECTION_IDS.FOROS],
      params: { opinionId: "opinion-1" },
      path: "/opinion/opinion-1",
      detailOrigin: null,
    });

    expect(getRouteStateFromPath("/news/news-1")).toEqual({
      sectionId: ROUTE_SECTION_IDS.FOROS,
      routeKey: ROUTE_KEY_BY_SECTION[ROUTE_SECTION_IDS.FOROS],
      params: { newsId: "news-1" },
      path: "/news/news-1",
      detailOrigin: null,
    });

    expect(getRouteStateFromPath("/foros/forum-1")).toEqual({
      sectionId: ROUTE_SECTION_IDS.FOROS,
      routeKey: ROUTE_KEY_BY_SECTION[ROUTE_SECTION_IDS.FOROS],
      params: { forumId: "forum-1" },
      path: "/foros/forum-1",
      detailOrigin: null,
    });

    expect(getRouteStateFromPath("/listas/lista-1")).toEqual({
      sectionId: ROUTE_SECTION_IDS.LISTAS,
      routeKey: ROUTE_KEY_BY_SECTION[ROUTE_SECTION_IDS.LISTAS],
      params: { listId: "lista-1" },
      path: "/listas/lista-1",
      detailOrigin: null,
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

  it("construye la ruta base de listas", () => {
    expect(getPathFromSection(ROUTE_SECTION_IDS.LISTAS)).toBe("/listas");
  });

  it("resuelve detalle de post con origen de navegación", () => {
    expect(
      getRouteStateFromPath("/post/post-1", {
        detailOrigin: {
          originViewKey: "history",
          originSnapshot: { activeTab: "personas", scrollTop: 320 },
        },
      })
    ).toEqual({
      sectionId: ROUTE_SECTION_IDS.HISTORIAL,
      routeKey: ROUTE_KEY_BY_SECTION[ROUTE_SECTION_IDS.HISTORIAL],
      params: { tab: "personas", postId: "post-1" },
      path: "/post/post-1",
      detailOrigin: {
        originViewKey: "history",
        originSnapshot: { activeTab: "personas", scrollTop: 320 },
      },
    });

    expect(
      getRouteStateFromPath("/post/post-2", {
        detailOrigin: {
          originViewKey: "foros",
          originSnapshot: {
            activeTab: "inicio",
            scrollTop: 90,
            activeForumId: "forum-9",
            selectedOpinionId: "op-9",
            selectedNewsId: "news-9",
          },
        },
      })
    ).toEqual({
      sectionId: ROUTE_SECTION_IDS.FOROS,
      routeKey: ROUTE_KEY_BY_SECTION[ROUTE_SECTION_IDS.FOROS],
      params: {
        tab: "inicio",
        forumId: "forum-9",
        opinionId: "op-9",
        newsId: "news-9",
        postId: "post-2",
      },
      path: "/post/post-2",
      detailOrigin: {
        originViewKey: "foros",
        originSnapshot: {
          activeTab: "inicio",
          scrollTop: 90,
          activeForumId: "forum-9",
          selectedOpinionId: "op-9",
          selectedNewsId: "news-9",
        },
      },
    });
  });
});
