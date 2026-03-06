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

  it("parsea subestado media sobre rutas de detalle", () => {
    expect(parseDetailRoute("/post/post-1?media=post-1-media-main")).toEqual({
      type: "post",
      pattern: "/post/:postId",
      params: { postId: "post-1", mediaId: "post-1-media-main" },
      path: "/post/post-1?media=post-1-media-main",
    });

    expect(parseDetailRoute("/opinion/opinion-1?media=opinion-1-media-main")?.params).toEqual({
      opinionId: "opinion-1",
      mediaId: "opinion-1-media-main",
    });
  });

  it("evita colisiones: /post no se parsea como perfil y valida handles reales", () => {
    expect(parseDetailRoute("/post/post-1")?.type).toBe("post");
    expect(parseDetailRoute("/@perfilinexistente")).toBeNull();
    expect(parseDetailRoute("/@tu_redaccion")?.type).toBe("profile");
  });

});
