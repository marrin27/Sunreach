/**
 * @file Utilidad de enrutado y contratos de rutas: routeHelpers.test.
 */
import {
  buildFeedEntityPath,
  buildFeedMediaViewerPath,
  parseDetailRoute,
} from "../../helpers/feedRouteHelpers";
import {
  buildForumsSearchPath,
  buildHistorialNewsDetailPath,
  buildSearchResultsPath,
} from "../../helpers/viewRouteHelpers";

describe("routeHelpers scoped feed routing", () => {
  it("buildFeedEntityPath usa un scope único (@handle o foro) para news/opinion", () => {
    expect(
      buildFeedEntityPath("news", "news-1", {
        handle: "@tu_redaccion",
        forum: "Alertas urbanas en tiempo real",
      })
    ).toBe("/@tu_redaccion/news/news-1");

    expect(
      buildFeedEntityPath("opinion", "op-1", {
        forum: "Alertas urbanas en tiempo real",
      })
    ).toBe("/alertas+urbanas+en+tiempo+real/opinion/op-1");
  });

  it("prioriza el nombre del foro cuando routeContext indica scopeType forum", () => {
    expect(
      buildFeedEntityPath("news", "news-99", {
        handle: "@tu_redaccion",
        forum: "Alertas urbanas en tiempo real",
        scopeType: "forum",
      })
    ).toBe("/alertas+urbanas+en+tiempo+real/news/news-99");
  });

  it("buildFeedMediaViewerPath genera segmentos /video|/photo para rutas scoped y directas", () => {
    expect(
      buildFeedMediaViewerPath("/@tu_redaccion/news/news-1", "media-1", "video")
    ).toBe("/@tu_redaccion/news/news-1/video/media-1");

    expect(buildFeedMediaViewerPath("/news/news-1", "media-2", "photo")).toBe(
      "/news/news-1/photo/media-2"
    );
  });

  it("serializa búsquedas con separador centralizado para espacios", () => {
    expect(buildSearchResultsPath("alerta urbana urgente")).toBe("/explore/search?q=alerta+urbana+urgente");
    expect(buildForumsSearchPath("debate abierto", { queryParams: { tab: "para ti" } })).toBe(
      "/forums/search?q=debate+abierto&tab=para%20ti"
    );
  });

  it("buildHistorialNewsDetailPath sincroniza el detalle local de historial usando query params", () => {
    expect(buildHistorialNewsDetailPath("historial-news-1")).toBe(
      "/history/tabs/news?newsId=historial-news-1"
    );
    expect(
      buildHistorialNewsDetailPath("historial-news-2", {
        tabId: "news",
        conversation: "discursion",
      })
    ).toBe("/history/tabs/news?newsId=historial-news-2&conversation=discursion");
  });

  it("parseDetailRoute reconoce rutas scoped y media por segmentos", () => {
    expect(parseDetailRoute("/@tu_redaccion/news/news-1")).toEqual({
      type: "news",
      params: {
        newsId: "news-1",
        mediaId: null,
        scope: "@tu_redaccion",
      },
    });

    expect(parseDetailRoute("/alertas-urbanas/opinion/op-1/photo/media-9")).toEqual({
      type: "opinion",
      params: {
        opinionId: "op-1",
        mediaId: "media-9",
        mediaType: "photo",
        scope: "alertas-urbanas",
      },
    });
  
    expect(parseDetailRoute("/news/news-3/video/media-22")).toEqual({
      type: "news",
      params: {
        newsId: "news-3",
        mediaId: "media-22",
        mediaType: "video",
      },
    });
  });
});
