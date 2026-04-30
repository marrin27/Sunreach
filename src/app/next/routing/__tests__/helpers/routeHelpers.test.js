import FeedRouteService from "../../feedRouteService";
import {
  EXPLORE_PATH,
  FORUMS_PATH,
  HISTORY_PATH,
  HOME_PATH,
  LISTS_PATH,
  LOGIN_PATH,
  NOTIFICATIONS_PATH,
  SETTINGS_PATH,
  ROUTE_PATHS,
} from "../../helpers/routePaths";
import {
  buildForumPath,
  buildForumsSearchPath,
  buildHistorialNewsDetailPath,
  buildListPath,
  buildSearchResultsPath,
  buildSettingsPath,
  buildTrendPath,
} from "../../helpers/viewRouteHelpers";

describe("FeedRouteService and viewRouteHelpers", () => {
  it("FeedRouteService uses one scope (@handle or forum) for news/opinion", () => {
    expect(
      FeedRouteService.buildDetailPath({
        entityType: "news",
        entityId: "news-1",
        routeContext: {
          handle: "@tu_redaccion",
          forum: "Alertas urbanas en tiempo real",
        },
      })
    ).toBe("/@tu_redaccion/news/news-1");

    expect(
      FeedRouteService.buildDetailPath({
        entityType: "opinion",
        entityId: "op-1",
        routeContext: {
          forum: "Alertas urbanas en tiempo real",
        },
      })
    ).toBe("/alertas+urbanas+en+tiempo+real/opinion/op-1");
  });

  it("prioritizes forum name when routeContext sets scopeType forum", () => {
    expect(
      FeedRouteService.buildDetailPath({
        entityType: "news",
        entityId: "news-99",
        routeContext: {
          handle: "@tu_redaccion",
          forum: "Alertas urbanas en tiempo real",
          scopeType: "forum",
        },
      })
    ).toBe("/alertas+urbanas+en+tiempo+real/news/news-99");
  });

  it("generates /video|/photo segments from scoped and direct routes", () => {
    expect(
      FeedRouteService.buildMediaPathFromDetailPath(
        "/@tu_redaccion/news/news-1",
        "media-1",
        "video"
      )
    ).toBe("/@tu_redaccion/news/news-1/video/media-1");

    expect(
      FeedRouteService.buildMediaPathFromDetailPath("/news/news-1", "media-2", "photo")
    ).toBe("/news/news-1/photo/media-2");
  });

  it("serializes search routes with centralized spacing separators", () => {
    expect(buildSearchResultsPath("alerta urbana urgente")).toBe(
      "/explore/search?q=alerta+urbana+urgente"
    );
    expect(buildForumsSearchPath("debate abierto", { queryParams: { tab: "para ti" } })).toBe(
      "/forums/search?q=debate+abierto&tab=para%20ti"
    );
  });

  it("exposes canonical main view paths", () => {
    expect(HOME_PATH).toBe(ROUTE_PATHS.home);
    expect(EXPLORE_PATH).toBe(ROUTE_PATHS.explore);
    expect(FORUMS_PATH).toBe(ROUTE_PATHS.forums);
    expect(HISTORY_PATH).toBe(ROUTE_PATHS.history);
    expect(LISTS_PATH).toBe(ROUTE_PATHS.lists);
    expect(NOTIFICATIONS_PATH).toBe(ROUTE_PATHS.notifications);
    expect(SETTINGS_PATH).toBe(ROUTE_PATHS.settings);
    expect(LOGIN_PATH).toBe(ROUTE_PATHS.login);
    expect(HOME_PATH).toBe("/home");
    expect(EXPLORE_PATH).toBe("/explore");
    expect(FORUMS_PATH).toBe("/forums");
    expect(HISTORY_PATH).toBe("/history");
    expect(LISTS_PATH).toBe("/lists");
    expect(NOTIFICATIONS_PATH).toBe("/notifications");
    expect(SETTINGS_PATH).toBe("/settings");
    expect(LOGIN_PATH).toBe("/login");
  });

  it("buildTrendPath centralizes trend route creation", () => {
    expect(buildTrendPath("trend-1")).toBe("/explore/trend/trend-1");
    expect(buildTrendPath()).toBe("/explore");
  });

  it("builds parameterized view routes with canonical fallbacks", () => {
    expect(buildForumPath("foro-tech")).toBe("/forums/foro-tech");
    expect(buildForumPath("foro-tech", "news")).toBe("/forums/foro-tech/tabs/news");
    expect(buildForumPath()).toBe("/forums");
    expect(buildListPath("lista-1")).toBe("/lists/lista-1");
    expect(buildListPath()).toBe("/lists");
    expect(buildSettingsPath("privacy")).toBe("/settings/privacy");
    expect(buildSettingsPath()).toBe("/settings");
  });

  it("buildHistorialNewsDetailPath syncs local history detail through query params", () => {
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

  it("recognizes scoped detail and media route segments", () => {
    expect(FeedRouteService.parseDetailPath("/@tu_redaccion/news/news-1")).toEqual({
      type: "news",
      params: {
        newsId: "news-1",
        mediaId: null,
        scope: "@tu_redaccion",
      },
    });

    expect(FeedRouteService.parseDetailPath("/alertas-urbanas/opinion/op-1/photo/media-9")).toEqual({
      type: "opinion",
      params: {
        opinionId: "op-1",
        mediaId: "media-9",
        mediaType: "photo",
        scope: "alertas-urbanas",
      },
    });

    expect(FeedRouteService.parseDetailPath("/news/news-3/video/media-22")).toEqual({
      type: "news",
      params: {
        newsId: "news-3",
        mediaId: "media-22",
        mediaType: "video",
      },
    });
  });
});
