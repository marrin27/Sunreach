import FeedRouteService from "@/application/navigation/bridges/feed/feedRouteService";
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
} from "../paths";
import {
  buildForumPath,
  buildForumsSearchPath,
  buildHistoryNewsDetailPath,
  buildListPath,
  buildSearchResultsPath,
  buildSettingsPath,
  buildTrendPath,
} from "../viewPaths";

describe("FeedRouteService and viewPaths", () => {
  it("FeedRouteService uses the unified u/f scope for news/opinion", () => {
    expect(
      FeedRouteService.buildDetailPath({
        entityType: "news",
        entityId: "news-1",
        routeContext: {
          handle: "@tu_redaccion",
          forum: "Alertas urbanas en tiempo real",
        },
      })
    ).toBe("/u/tu_redaccion/news/news-1");

    expect(
      FeedRouteService.buildDetailPath({
        entityType: "opinion",
        entityId: "op-1",
        routeContext: {
          forum: "Alertas urbanas en tiempo real",
        },
      })
    ).toBe("/f/alertas+urbanas+en+tiempo+real/opinion/op-1");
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
    ).toBe("/f/alertas+urbanas+en+tiempo+real/news/news-99");
  });

  it("generates /video|/photo segments from unified routes only", () => {
    expect(
      FeedRouteService.buildMediaPathFromDetailPath(
        "/u/tu_redaccion/news/news-1",
        "media-1",
        "video"
      )
    ).toBe("/u/tu_redaccion/news/news-1/video/media-1");

    expect(
      FeedRouteService.buildMediaPathFromDetailPath("/invalid/feed-path", "media-2", "photo")
    ).toBeNull();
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

  it("buildHistoryNewsDetailPath syncs local history detail through query params", () => {
    expect(buildHistoryNewsDetailPath("historial-news-1")).toBe(
      "/history/tabs/news?newsId=historial-news-1"
    );
    expect(
      buildHistoryNewsDetailPath("historial-news-2", {
        tabId: "news",
        conversation: "discursion",
      })
    ).toBe("/history/tabs/news?newsId=historial-news-2&conversation=discursion");
  });

  it("recognizes unified detail and media route segments", () => {
    expect(FeedRouteService.parseDetailPath("/u/tu_redaccion/news/news-1")).toEqual({
      type: "news",
      params: {
        newsId: "news-1",
        publicId: "news-1",
        ownerSlug: "tu_redaccion",
        mediaId: null,
        scope: "u",
      },
    });

    expect(FeedRouteService.parseDetailPath("/f/alertas-urbanas/opinion/op-1/photo/media-9")).toEqual({
      type: "opinion",
      params: {
        opinionId: "op-1",
        publicId: "op-1",
        ownerSlug: "alertas-urbanas",
        mediaId: "media-9",
        mediaType: "photo",
        scope: "f",
      },
    });

    expect(FeedRouteService.parseDetailPath("/invalid/feed-path/video/media-22")).toBeNull();
  });
});
