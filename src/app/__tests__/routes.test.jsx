import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { AppRoutes } from "../routes";
import { notFoundContent } from "../../interfaces/NotFound/NotFound.data";

jest.mock("../../interfaces/Login", () => ({
  __esModule: true,
  default: ({ onLogin }) => (
    <div>
      <p>Login view</p>
      <button type="button" onClick={() => onLogin?.()}>
        Login action
      </button>
    </div>
  ),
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
  const { Outlet, useNavigate } = require("react-router-dom");

  return {
    __esModule: true,
    default: () => {
      const navigate = useNavigate();

      return (
        <>
          <button type="button" onClick={() => navigate("/explorar")}>Go explorar</button>
          <button type="button" onClick={() => navigate("/foros")}>Go foros</button>
          <button type="button" onClick={() => navigate("/listas")}>Go listas</button>
          <Outlet />
        </>
      );
    },
  };
});

function createRouteContext() {
  return {
    routeInfo: { routeKey: "profile:@alicia", params: { handle: "@alicia", tab: "posts" } },
    homeScopeValue: { routeKey: "home", initialScrollTop: 0, initialSelectedPostId: null },
    currentProfileHandle: "@yo",
    activeProfileHandle: "@alicia",
    profileFallbackData: null,
    profileReturnInfo: null,
    exploreViewState: { activeTab: "para-ti", scrollTop: 0 },
    exploreSearchViewState: { query: "", activeTab: "top" },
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
    notificationsViewState: { activeTab: "todos", scrollTop: 0 },
    listsViewState: { scrollTop: 0, activeListId: null, selectedPostId: null },
    profileViewState: {
      activeTab: "posts",
      scrollTop: 0,
      selectedPostId: null,
      selectedOpinionId: null,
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
    },
    shouldRenderComposerHost: false,
    resolvedActiveSection: "Inicio",
  };
}

function createAuth(overrides = {}) {
  return {
    isAuthenticated: true,
    onLogin: jest.fn(),
    ...overrides,
  };
}

describe("AppRoutes", () => {
  it("renderiza NotFoundPage para wildcard", () => {
    render(
      <MemoryRouter initialEntries={["/foo/bar"]}>
        <AppRoutes
          shellProps={createShellProps()}
          routeContext={createRouteContext()}
          auth={createAuth()}
        />
      </MemoryRouter>
    );

    expect(screen.getByRole("heading", { name: notFoundContent.title })).toBeInTheDocument();
  });

  it("permite volver a /home desde NotFoundPage", async () => {
    render(
      <MemoryRouter initialEntries={["/foo/bar"]}>
        <AppRoutes
          shellProps={createShellProps()}
          routeContext={createRouteContext()}
          auth={createAuth()}
        />
      </MemoryRouter>
    );

    const homeLink = screen.getByRole("link", { name: notFoundContent.homeLabel });
    expect(homeLink).toHaveAttribute("href", "/home");

    userEvent.click(homeLink);

    expect(screen.getByTestId("home-view")).toBeInTheDocument();
  });


  it("no rompe al construir rutas si activeProfileHandle es null fuera de perfil", () => {
    const routeContext = createRouteContext();
    routeContext.routeInfo = { routeKey: "home", params: {} };
    routeContext.activeProfileHandle = null;

    render(
      <MemoryRouter initialEntries={["/home"]}>
        <AppRoutes
          shellProps={createShellProps()}
          routeContext={routeContext}
          auth={createAuth()}
        />
      </MemoryRouter>
    );

    expect(screen.getByTestId("home-view")).toBeInTheDocument();
  });
  it("resuelve una ruta de detalle al componente esperado", () => {
    render(
      <MemoryRouter initialEntries={["/explorar/trend/trend-99"]}>
        <AppRoutes
          shellProps={createShellProps()}
          routeContext={createRouteContext()}
          auth={createAuth()}
        />
      </MemoryRouter>
    );

    expect(screen.getByText("Trend detail view")).toBeInTheDocument();
  });


  it("renderiza NotFoundPage para perfil inexistente en dataset real", () => {
    const routeContext = createRouteContext();
    routeContext.routeInfo = {
      routeKey: "profile:@perfilinexistente",
      params: { handle: "@perfilinexistente", tab: "posts" },
    };
    routeContext.activeProfileHandle = "@perfilinexistente";

    render(
      <MemoryRouter initialEntries={["/@perfilinexistente"]}>
        <AppRoutes
          shellProps={createShellProps()}
          routeContext={routeContext}
          auth={createAuth()}
        />
      </MemoryRouter>
    );

    expect(screen.getByRole("heading", { name: notFoundContent.title })).toBeInTheDocument();
  });

  it("renderiza Foros en la ruta /foros", () => {
    const routeContext = createRouteContext();
    routeContext.routeInfo = { routeKey: "foros", params: {} };

    render(
      <MemoryRouter initialEntries={["/foros"]}>
        <AppRoutes
          shellProps={createShellProps()}
          routeContext={routeContext}
          auth={createAuth()}
        />
      </MemoryRouter>
    );

    expect(screen.getByText("Foros view")).toBeInTheDocument();
  });
});
