import {
  buildFeedEntityPath,
  buildFeedMediaViewerPath,
  parseDetailRoute,
} from "./routeHelpers";

describe("routeHelpers scoped feed routing", () => {
  it("buildFeedEntityPath usa ruta scoped para news/opinion cuando hay contexto de foro", () => {
    expect(
      buildFeedEntityPath("news", "news-1", {
        handle: "@tu_redaccion",
        forum: "Alertas urbanas en tiempo real",
      })
    ).toBe("/@tu_redaccion/Alertas%20urbanas%20en%20tiempo%20real/news/news-1");

    expect(
      buildFeedEntityPath("opinion", "op-1", {
        handle: "@tu_redaccion",
        forum: "Alertas urbanas en tiempo real",
      })
    ).toBe("/@tu_redaccion/Alertas%20urbanas%20en%20tiempo%20real/opinion/op-1");
  });

  it("buildFeedMediaViewerPath genera segmentos /video|/photo para rutas scoped", () => {
    expect(
      buildFeedMediaViewerPath(
        "/@tu_redaccion/Alertas%20urbanas%20en%20tiempo%20real/news/news-1",
        "media-1",
        "video"
      )
    ).toBe("/@tu_redaccion/Alertas%20urbanas%20en%20tiempo%20real/news/news-1/video/media-1");
  });

  it("parseDetailRoute reconoce rutas scoped de detalle y media", () => {
    expect(
      parseDetailRoute("/@tu_redaccion/Alertas%20urbanas%20en%20tiempo%20real/news/news-1")
    ).toEqual({
      type: "news",
      params: {
        newsId: "news-1",
        mediaId: null,
        handle: "tu_redaccion",
        forum: "Alertas%20urbanas%20en%20tiempo%20real",
      },
    });

    expect(
      parseDetailRoute(
        "/@tu_redaccion/Alertas%20urbanas%20en%20tiempo%20real/opinion/op-1/photo/media-9"
      )
    ).toEqual({
      type: "opinion",
      params: {
        opinionId: "op-1",
        mediaId: "media-9",
        mediaType: "photo",
        handle: "tu_redaccion",
        forum: "Alertas%20urbanas%20en%20tiempo%20real",
      },
    });
  });
});
