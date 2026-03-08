import {
  buildFeedMediaViewerPath,
  buildFeedMediaViewerSearch,
  parseDetailRoute,
} from "../config/detailRoutes.config";

describe("detailRoutes.config media subroutes", () => {
  it("construye query para viewer de media", () => {
    expect(buildFeedMediaViewerSearch("post-1-media-main")).toBe("?media=post-1-media-main");
    expect(buildFeedMediaViewerPath("/post/post-1", "post-1-media-main")).toBe(
      "/post/post-1?media=post-1-media-main"
    );
  });

  it("parsea subestado media sobre rutas de detalle soportadas", () => {
    expect(parseDetailRoute("/foros/forum-1?media=forum-1-media-main")?.params).toEqual({
      forumId: "forum-1",
      mediaId: "forum-1-media-main",
    });

    expect(parseDetailRoute("/listas/lista-1?media=lista-1-media-main")?.params).toEqual({
      listId: "lista-1",
      mediaId: "lista-1-media-main",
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
