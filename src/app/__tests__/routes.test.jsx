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

jest.mock("../../interfaces/Home", () => {
  const React = require("react");
  const { useViewStateScope } = require("../../shared/contexts/ViewStateScopeContext");

  return () => {
    const viewState = useViewStateScope();
    return (
      <div data-testid="home-view">
        Home view {viewState?.initialSelectedPostId ?? "none"}
      </div>
    );
  };
});
jest.mock("../../interfaces/Explore", () => {
  const React = require("react");
  const { useViewStateScope } = require("../../shared/contexts/ViewStateScopeContext");

  return () => {
    const viewState = useViewStateScope();
    return (
      <div>
        Explore view searchScroll:{viewState?.initialSearchState?.scrollTop ?? 0} selected:{viewState?.initialSearchState?.selectedPostId ?? "none"}
      </div>
    );
  };
});
jest.mock("../../interfaces/Siguiendo", () => () => <div>Siguiendo view</div>);
jest.mock("../../interfaces/Profile", () => () => <div>Profile view</div>);
jest.mock("../../interfaces/Historial", () => {
  const React = require("react");
  const { useViewStateScope } = require("../../shared/contexts/ViewStateScopeContext");

  return () => {
    const viewState = useViewStateScope();
    return (
      <div>
        Historial view {viewState?.initialActiveTab} scroll:{viewState?.initialScrollTop ?? 0} selected:{viewState?.initialSelectedPostId ?? "none"}
      </div>
    );
  };
});
jest.mock("../../interfaces/Notificaciones", () => {
  const React = require("react");
  const { useViewStateScope } = require("../../shared/contexts/ViewStateScopeContext");

  return () => {
    const viewState = useViewStateScope();
    return <div>Notificaciones view {viewState?.initialActiveTab}</div>;
  };
});
jest.mock("../../interfaces/Listas", () => {
  const React = require("react");
  const { useViewStateScope } = require("../../shared/contexts/ViewStateScopeContext");

  return () => {
    const viewState = useViewStateScope();
    return <div>Listas view {viewState?.initialActiveListId ?? "none"} scroll:{viewState?.initialScrollTop ?? 0} selected:{viewState?.initialSelectedPostId ?? "none"}</div>;
  };
});
jest.mock("../../interfaces/Foros", () => {
  const React = require("react");
  const { useViewStateScope } = require("../../shared/contexts/ViewStateScopeContext");

  return () => {
    const viewState = useViewStateScope();
    return (
      <div>
        Foros view tab:{viewState?.initialActiveTab ?? "inicio"} scroll:{viewState?.initialScrollTop ?? 0} post:{viewState?.initialSelectedPostId ?? "none"} {viewState?.initialSelectedOpinionId ?? "no-opinion"} {viewState?.initialSelectedNewsId ?? "no-news"}
      </div>
    );
  };
});
jest.mock("../../interfaces/Explore/TrendDetail", () => () => <div>Trend detail view</div>);

jest.mock("../AppShell", () => {
  const { Outlet, useNavigate, useLocation } = require("react-router-dom");

  return {
    __esModule: true,
    default: () => {
      const navigate = useNavigate();
      const location = useLocation();

      return (
        <>
          <span data-testid="pathname">{location.pathname}</span>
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
    routeInfo: {
      sectionId: "Perfil",
      routeKey: "profile:@alicia",
      params: { handle: "@alicia", tab: "posts" },
    },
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
    postDetailOrigin: null,
    originViewState: null,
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
    routeContext.routeInfo = { sectionId: "Inicio", routeKey: "home", params: {} };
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
      sectionId: "Perfil",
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

  it("prioriza tab de la URL sobre estado recordado en Historial", () => {
    const routeContext = createRouteContext();
    routeContext.routeInfo = { sectionId: "Historial", routeKey: "history", params: { tab: "personas" } };
    routeContext.historyViewState.activeTab = "posts";

    render(
      <MemoryRouter initialEntries={["/historial/tab/personas"]}>
        <AppRoutes
          shellProps={createShellProps()}
          routeContext={routeContext}
          auth={createAuth()}
        />
      </MemoryRouter>
    );

    expect(screen.getByText("Historial view personas scroll:0 selected:none")).toBeInTheDocument();
  });

  it("prioriza tab de la URL sobre estado recordado en Notificaciones", () => {
    const routeContext = createRouteContext();
    routeContext.routeInfo = { sectionId: "Notificaciones", routeKey: "notifications", params: { tab: "menciones" } };
    routeContext.notificationsViewState.activeTab = "todos";

    render(
      <MemoryRouter initialEntries={["/notificaciones/tab/menciones"]}>
        <AppRoutes
          shellProps={createShellProps()}
          routeContext={routeContext}
          auth={createAuth()}
        />
      </MemoryRouter>
    );

    expect(screen.getByText("Notificaciones view menciones")).toBeInTheDocument();
  });

  it("hidrata Foros con opinionId/newsId desde URL de recurso", () => {
    const routeContext = createRouteContext();
    routeContext.routeInfo = { sectionId: "Foros", routeKey: "foros", params: { opinionId: "op-1", newsId: "news-9" } };

    render(
      <MemoryRouter initialEntries={["/opinion/op-1"]}>
        <AppRoutes
          shellProps={createShellProps()}
          routeContext={routeContext}
          auth={createAuth()}
        />
      </MemoryRouter>
    );

    expect(screen.getByText("Foros view tab:inicio scroll:0 post:none op-1 news-9")).toBeInTheDocument();
  });


  it("redirige rutas legacy de perfil hacia formato canónico", () => {
    const routeContext = createRouteContext();
    routeContext.routeInfo = {
      sectionId: "Perfil",
      routeKey: "profile:@tu_redaccion",
      params: { handle: "@tu_redaccion", tab: "posts" },
    };
    routeContext.activeProfileHandle = "@tu_redaccion";

    render(
      <MemoryRouter initialEntries={["/perfil/tu_redaccion/likes"]}>
        <AppRoutes
          shellProps={createShellProps()}
          routeContext={routeContext}
          auth={createAuth()}
        />
      </MemoryRouter>
    );

    expect(screen.getByTestId("pathname")).toHaveTextContent("/@tu_redaccion/tab/likes");
  });

  it("renderiza Foros en la ruta /foros", () => {
    const routeContext = createRouteContext();
    routeContext.routeInfo = { sectionId: "Foros", routeKey: "foros", params: {} };

    render(
      <MemoryRouter initialEntries={["/foros"]}>
        <AppRoutes
          shellProps={createShellProps()}
          routeContext={routeContext}
          auth={createAuth()}
        />
      </MemoryRouter>
    );

    expect(screen.getByText(/Foros view/)).toBeInTheDocument();
  });

  it("renderiza /post/:id siempre sobre Home y mantiene detailOrigin", () => {
    const routeContext = createRouteContext();

    routeContext.routeInfo = {
      sectionId: "Inicio",
      routeKey: "home",
      params: { postId: "post-home" },
      detailOrigin: {
        originViewKey: "history",
        originSnapshot: { activeTab: "personas", scrollTop: 480, selectedPostId: "post-home" },
      },
    };
    routeContext.postDetailOrigin = routeContext.routeInfo.detailOrigin;
    routeContext.homeScopeValue = {
      ...routeContext.homeScopeValue,
      initialSelectedPostId: "post-home",
    };

    render(
      <MemoryRouter initialEntries={["/post/post-home"]}>
        <AppRoutes
          shellProps={createShellProps()}
          routeContext={routeContext}
          auth={createAuth()}
        />
      </MemoryRouter>
    );

    expect(screen.getByTestId("home-view")).toHaveTextContent("post-home");
  });


});
