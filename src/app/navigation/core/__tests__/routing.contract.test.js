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
  isFeedDetailPath,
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
      expect(buildPath(ROUTE_IDS.LIST_DETAIL, { listId: "lista-1", mediaId: "media-9" })).toBe(
        "/listas/lista-1"
      );
    });

    it("resolveRouteState resuelve rutas canónicas de feed", () => {
      expect(resolveRouteState("/post/post-55?media=hero")).toEqual({
        routeId: ROUTE_IDS.POST_DETAIL,
        sectionId: ROUTE_SECTION_IDS.FEED,
        routeKey: "feed-detail",
        params: { postId: "post-55", mediaId: "hero" },
        path: "/post/post-55",
        detailOrigin: null,
      });
    });

    it("parsePath respeta precedencia del catálogo", () => {
      expect(parsePath("/@tu_redaccion/tab/posts")?.routeId).toBe(ROUTE_IDS.PERFIL_TAB);
      expect(parsePath("/foros/forum-1")?.routeId).toBe(ROUTE_IDS.FORUM_DETAIL);
    });
  });

  describe("detalle feed desactivado", () => {
    it("construye query para viewer de media como helper aislado", () => {
      expect(buildFeedMediaViewerSearch("post-1-media-main")).toBe("?media=post-1-media-main");
      expect(buildFeedMediaViewerPath("/post/post-1", "post-1-media-main")).toBe(
        "/post/post-1?media=post-1-media-main"
      );
    });

    it("no parsea rutas de feed como detalles", () => {
      expect(parseDetailRoute("/post/post-1?media=post-1-media-main")).toEqual(
        expect.objectContaining({
          type: "post",
          params: { postId: "post-1", mediaId: "post-1-media-main" },
        })
      );
      expect(parseDetailRoute("/opinion/opinion-1")?.type).toBe("opinion");
      expect(parseDetailRoute("/news/news-1")?.type).toBe("news");
      expect(parseDetailRoute("/@tu_redaccion")?.type).toBe("profile");
    });
  });

  describe("single source of truth: feed detail detection", () => {
    it("usa navigationEngine para clasificar feed detail y evita reglas duplicadas", () => {
      expect(isFeedDetailPath("/post/post-1")).toBe(true);
      expect(isFeedDetailPath("/opinion/op-1")).toBe(true);
      expect(isFeedDetailPath("/news/news-1?media=hero")).toBe(true);
      expect(isFeedDetailPath("/foros")).toBe(false);
      expect(isFeedDetailPath("/@tu_redaccion/tab/posts")).toBe(false);
      expect(isFeedDetailPath("/explorar/trend/react")).toBe(false);
    });

    it("mantiene sincronía entre parseDetailRoute e isFeedDetailPath", () => {
      const samples = [
        "/post/post-1",
        "/opinion/op-1",
        "/news/news-1?media=hero",
        "/foros",
        "/listas/lista-1",
        "/@tu_redaccion",
      ];

      samples.forEach((path) => {
        const parsed = parseDetailRoute(path);
        const expected = parsed ? ["post", "opinion", "news"].includes(parsed.type) : false;
        expect(isFeedDetailPath(path)).toBe(expected);
      });
    });
  });

  describe("comparativa shadow (legacy vs engine)", () => {
    const samples = [
      "/",
      "/home",
      "/post/post-1",
      "/opinion/opinion-1",
      "/news/news-1",
      "/foros",
      "/foros/tab/sugeridos",
      "/foros/forum-1",
      "/historial/tab/personas",
      "/notificaciones/tab/menciones",
      "/listas/lista-1",
      "/explorar",
      "/explorar/trend/trend-1",
      "/@tu_redaccion/tab/posts",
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
