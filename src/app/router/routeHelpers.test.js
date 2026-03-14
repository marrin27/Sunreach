import {
  buildFeedEntityPath,
  buildFeedMediaViewerPath,
  parseDetailRoute,
} from "./routeHelpers";

describe("routeHelpers scoped feed routing", () => {
  it("buildFeedEntityPath usa un scope único (@handle o foro) para news/opinion", () => {
    expect(
      buildFeedEntityPath("news", "news-1", {
        handle: "@tu_redaccion",
        forum: "Alertas urbanas en tiempo real",
      })
    ).toBe("/%40tu_redaccion/news/news-1");

    expect(
      buildFeedEntityPath("opinion", "op-1", {
        forum: "Alertas urbanas en tiempo real",
      })
    ).toBe("/Alertas%20urbanas%20en%20tiempo%20real/opinion/op-1");
  });



  it("prioriza el nombre del foro cuando routeContext indica scopeType forum", () => {
    expect(
      buildFeedEntityPath("news", "news-99", {
        handle: "@tu_redaccion",
        forum: "Alertas urbanas en tiempo real",
        scopeType: "forum",
      })
    ).toBe("/Alertas%20urbanas%20en%20tiempo%20real/news/news-99");
  });

  it("usa rutas scoped para entityType post cuando hay routeContext", () => {
    expect(
      buildFeedEntityPath("post", "news-7", {
        handle: "@agenciaglobal",
      })
    ).toBe("/%40agenciaglobal/news/news-7");
  });
  it("buildFeedMediaViewerPath genera segmentos /video|/photo para rutas scoped y directas", () => {
    expect(
      buildFeedMediaViewerPath("/%40tu_redaccion/news/news-1", "media-1", "video")
    ).toBe("/%40tu_redaccion/news/news-1/video/media-1");

    expect(buildFeedMediaViewerPath("/news/news-1", "media-2", "photo")).toBe(
      "/news/news-1/photo/media-2"
    );
  });

  it("parseDetailRoute reconoce rutas scoped y media por segmentos", () => {
    expect(parseDetailRoute("/%40tu_redaccion/news/news-1")).toEqual({
      type: "news",
      params: {
        newsId: "news-1",
        mediaId: null,
        scope: "%40tu_redaccion",
      },
    });

    expect(parseDetailRoute("/Alertas%20urbanas/opinion/op-1/photo/media-9")).toEqual({
      type: "opinion",
      params: {
        opinionId: "op-1",
        mediaId: "media-9",
        mediaType: "photo",
        scope: "Alertas%20urbanas",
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
