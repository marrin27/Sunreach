import { ROUTE_KEY_BY_SECTION, ROUTE_SECTION_IDS } from "../../config/routes.config";
import { ROUTE_IDS } from "../routeCatalog";
import {
  buildFeedMediaViewerPath,
  buildFeedMediaViewerSearch,
  buildPath,
  getPathFromSection,
  getRouteStateFromPath,
  getSectionFromPath,
  normalizeAppPath,
  parseDetailRoute,
  parsePath,
  resolveRouteState,
} from "../navigationEngine";

describe("routing contract", () => {
  describe("normalización y resolución de sección", () => {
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

    it("resuelve secciones con rutas dinámicas", () => {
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
  });

  describe("builders y parseo canónico", () => {
    it("construye rutas por sección y tabs", () => {
      const path = getPathFromSection(ROUTE_SECTION_IDS.PERFIL, {
        profileHandle: "maria",
        profileTab: "likes",
      });

      expect(path).toBe("/@maria/tab/likes");
      expect(getPathFromSection(ROUTE_SECTION_IDS.LISTAS)).toBe("/listas");
    });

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

    it("usa prioridad para rutas compatibles por prefijo", () => {
      expect(parsePath("/foros/tab/sugeridos")?.routeId).toBe(ROUTE_IDS.FOROS_TAB);
      expect(parsePath("/foros/forum-1")?.routeId).toBe(ROUTE_IDS.FORUM_DETAIL);
    });
  });

  describe("detalle feed y política de media", () => {
    it("construye query para viewer de media", () => {
      expect(buildFeedMediaViewerSearch("post-1-media-main")).toBe("?media=post-1-media-main");
      expect(buildFeedMediaViewerPath("/post/post-1", "post-1-media-main")).toBe(
        "/post/post-1?media=post-1-media-main"
      );
    });

    it("parsea subestado media solo sobre rutas de feed", () => {
      expect(parseDetailRoute("/post/post-1?media=post-1-media-main")?.params).toEqual({
        postId: "post-1",
        mediaId: "post-1-media-main",
      });

      expect(parseDetailRoute("/foros/forum-1?media=forum-1-media-main")?.params).toEqual({
        forumId: "forum-1",
      });
    });

    it("parsea rutas canónicas de feed y valida handles reales", () => {
      expect(parseDetailRoute("/post/post-1")?.type).toBe("post");
      expect(parseDetailRoute("/opinion/opinion-1")?.type).toBe("opinion");
      expect(parseDetailRoute("/news/news-1")?.type).toBe("news");
      expect(parseDetailRoute("/@perfilinexistente")).toBeNull();
      expect(parseDetailRoute("/@tu_redaccion")?.type).toBe("profile");
    });
  });

  describe("comparativa shadow (legacy vs engine)", () => {
    const samples = [
      "/",
      "/home",
      "/foros",
      "/foros/tab/sugeridos",
      "/foros/forum-1",
      "/historial/tab/personas",
      "/notificaciones/tab/menciones",
      "/listas/lista-1",
      "/explorar",
      "/explorar/trend/trend-1",
      "/@tu_redaccion/tab/posts",
      "/post/post-1?media=hero",
      "/ruta-inexistente",
    ];

    it.each(samples)("parsePath y resolveRouteState mantienen contrato para %s", (samplePath) => {
      const normalizedPath = normalizeAppPath(samplePath);
      const parsed = parsePath(normalizedPath);
      const resolved = resolveRouteState(normalizedPath);

      if (!parsed) {
        expect(resolved.routeId).toBeNull();
        return;
      }

      expect(resolved.routeId).toBe(parsed.routeId);
      expect(resolved.sectionId).toBe(parsed.sectionId);
      expect(resolved.path).toBe(parsed.canonicalPath);
    });
  });
});
