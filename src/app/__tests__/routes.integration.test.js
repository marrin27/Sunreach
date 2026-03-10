import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { AppRoutes, createAppShellChildRoutes } from "../routes";
import { APP_ROUTES } from "../navigation/config/routes.config";

jest.mock("../../interfaces/Login", () => ({
  __esModule: true,
  default: () => <div>Login view</div>,
}));

jest.mock("../../interfaces/Home", () => () => <div data-testid="home-view">Home view</div>);
jest.mock("../../interfaces/Explore", () => () => <div>Explore view</div>);
jest.mock("../../interfaces/Siguiendo", () => () => <div>Siguiendo view</div>);
jest.mock("../../interfaces/Profile", () => () => <div>Profile view</div>);
jest.mock("../../interfaces/Historial", () => () => <div>Historial view</div>);
jest.mock("../../interfaces/Notificaciones", () => () => <div>Notificaciones view</div>);
jest.mock("../../interfaces/Listas", () => () => <div>Listas view</div>);
jest.mock("../../interfaces/Foros", () => () => <div>Foros view</div>);
jest.mock("../../interfaces/Explore/TrendDetail", () => () => <div>Trend detail view</div>);

jest.mock("../AppShell", () => {
  const { Outlet } = require("react-router-dom");

  return {
    __esModule: true,
    default: () => <Outlet />,
  };
});

function createRouteContext({ detailOrigin = null, resolvedActiveSection = null, ownerRouteKey = "home" } = {}) {
  return {
    routeInfo: {
      sectionId: "Inicio",
      routeKey: "feed-detail",
      path: "/post/post-home",
      params: { postId: "post-home" },
      detailOrigin,
    },
    resolvedActiveSection,
    activeTrendId: null,
    homeScopeValue: { routeKey: "home", initialScrollTop: 0, initialSelectedPostId: null },
    currentProfileHandle: "@tu_redaccion",
    activeProfileHandle: ownerRouteKey.startsWith("profile:") ? ownerRouteKey.replace("profile:", "") : null,
    profileFallbackData: null,
    profileReturnInfo: null,
    exploreViewState: { activeTab: "para-ti", scrollTop: 0 },
    exploreSearchViewState: { query: "", activeTab: "top", scrollTop: 0, selectedPostId: null },
    trendViewState: { scrollTop: 0, selectedPostId: null },
    forosViewState: {
      scrollTop: 0,
      activeTab: "inicio",
      activeForumId: null,
      selectedOpinionId: null,
      selectedNewsId: null,
      selectedPostId: null,
    },
    followingViewState: { scrollTop: 0 },
    historyViewState: { activeTab: "posts", scrollTop: 0, selectedPostId: null },
    notificationsViewState: { activeTab: "todos", scrollTop: 0, selectedPostId: null },
    listsViewState: { scrollTop: 0, activeListId: null, selectedPostId: null },
    profileViewState: {
      activeTab: "posts",
      scrollTop: 0,
      selectedPostId: null,
      selectedOpinionId: null,
      selectedNewsId: null,
    },
    composerController: {
      pendingComposer: false,
      composerPresetPost: null,
      composerForumContext: null,
      handleComposerIntentHandled: jest.fn(),
      handleComposerClosed: jest.fn(),
    },
    navigationController: {
      handleOpenTrend: jest.fn(),
      handleCloseTrend: jest.fn(),
    },
    rememberTrendStateHandler: jest.fn(),
    rememberProfileState: jest.fn(),
    rememberViewState: jest.fn(),
  };
}

function createShellProps() {
  return {
    appShellValue: { activeSection: "Inicio" },
    profileNavigationValue: {},
    interactionHandlers: {
      openPostDetail: jest.fn(),
      openOpinionDetail: jest.fn(),
      openNewsDetail: jest.fn(),
    },
    shouldRenderComposerHost: false,
    resolvedActiveSection: "Inicio",
  };
}

function createAuth() {
  return {
    isAuthenticated: true,
    onLogin: jest.fn(),
  };
}

describe("routes integration", () => {
  it("enlaza todas las rutas de APP_ROUTES en el árbol del AppShell", () => {
    const routeElements = {
      home: "home",
      explorar: "explorar",
      trendDetail: "trendDetail",
      feedDetail: "feedDetail",
      foros: "foros",
      siguiendo: "siguiendo",
      historial: "historial",
      notificaciones: "notificaciones",
      listas: "listas",
      perfil: "perfil",
    };

    const childRoutes = createAppShellChildRoutes(routeElements);

    expect(childRoutes.map((route) => route.path)).toEqual(
      APP_ROUTES.map((route) => (route.path.startsWith("/") ? route.path.slice(1) : route.path)),
    );
  });

  it("incluye rutas de tab para estados navegables por URL", () => {
    const paths = APP_ROUTES.map((route) => route.path);

    expect(paths).toEqual(
      expect.arrayContaining([
        "/foros/tab/:tab",
        "/historial/tab/:tab",
      ]),
    );
  });

  it.each([
    ["profile", { originViewKey: "profile:@tu_redaccion" }, "Profile view"],
    ["history", { originViewKey: "history" }, "Historial view"],
    ["notifications", { originViewKey: "notifications" }, "Notificaciones view"],
    ["trend", { originViewKey: "trend-react" }, "Trend detail view"],
  ])(
    "evita flash a Home para deep links de %s cuando la ownership aún no está resuelta",
    (_, originResolved, resolvedText) => {
      const unresolvedContext = createRouteContext({ detailOrigin: null, resolvedActiveSection: null });

      const { rerender } = render(
        <MemoryRouter initialEntries={["/post/post-home"]}>
          <AppRoutes
            shellProps={createShellProps()}
            routeContext={unresolvedContext}
            auth={createAuth()}
          />
        </MemoryRouter>,
      );

      expect(screen.getByTestId("feed-detail-placeholder")).toBeInTheDocument();
      expect(screen.queryByTestId("home-view")).not.toBeInTheDocument();

      const resolvedContext = createRouteContext({
        detailOrigin: originResolved,
        resolvedActiveSection: "Inicio",
      });

      rerender(
        <MemoryRouter initialEntries={["/post/post-home"]}>
          <AppRoutes
            shellProps={createShellProps()}
            routeContext={resolvedContext}
            auth={createAuth()}
          />
        </MemoryRouter>,
      );

      expect(screen.queryByTestId("feed-detail-placeholder")).not.toBeInTheDocument();
      expect(screen.queryByTestId("home-view")).not.toBeInTheDocument();
      expect(screen.getByText(resolvedText)).toBeInTheDocument();
    },
  );
});
