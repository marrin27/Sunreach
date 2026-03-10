import { renderHook } from "@testing-library/react";
import { useRouteStateBridge } from "../hooks/useRouteStateBridge";

describe("useRouteStateBridge", () => {
  it("sincroniza trend desde la URL autenticada", () => {
    const deps = {
      navigationFacade: {
        normalizePath: (path) => path,
        getRouteState: () => ({ routeKey: "trend-react", sectionId: "Explorar", params: { trendId: "react" } }),
      },
      pathname: "/explorar/trend/react",
      isAuthenticated: true,
      activeTrendId: null,
      setActiveTrendId: jest.fn(),
      hydrateProfileRoute: jest.fn(),
      resetProfileNavigation: jest.fn(),
    };

    const { result } = renderHook(() => useRouteStateBridge(deps));

    expect(result.current.routeInfo.sectionId).toBe("Explorar");
    expect(result.current.routeInfo.params.trendId).toBe("react");
    expect(result.current.resolvedActiveSection).toBe("Explorar");
    expect(deps.setActiveTrendId).toHaveBeenCalledWith("react");
    expect(deps.hydrateProfileRoute).not.toHaveBeenCalled();
  });

  it("hidrata perfil cuando la ruta apunta a perfil", () => {
    const deps = {
      navigationFacade: {
        normalizePath: (path) => path,
        getRouteState: () => ({ routeKey: "profile:@tu_redaccion", sectionId: "Perfil", params: { handle: "@tu_redaccion" } }),
      },
      pathname: "/@tu_redaccion",
      isAuthenticated: true,
      activeTrendId: null,
      setActiveTrendId: jest.fn(),
      hydrateProfileRoute: jest.fn(),
      resetProfileNavigation: jest.fn(),
    };

    renderHook(() => useRouteStateBridge(deps));

    expect(deps.hydrateProfileRoute).toHaveBeenCalledWith("@tu_redaccion");
    expect(deps.setActiveTrendId).not.toHaveBeenCalled();
  });

  it("mantiene sección de origen en feed detail para evitar flash a Inicio", () => {
    const deps = {
      navigationFacade: {
        normalizePath: (path) => path,
        getRouteState: () => ({
          routeKey: "home",
          sectionId: "Inicio",
          path: "/post/post-9",
          params: { postId: "post-9" },
          detailOrigin: { originViewKey: "history" },
        }),
      },
      pathname: "/post/post-9",
      isAuthenticated: true,
      activeSection: "Historial",
      activeTrendId: null,
      setActiveSection: jest.fn(),
      setActiveTrendId: jest.fn(),
      hydrateProfileRoute: jest.fn(),
      resetProfileNavigation: jest.fn(),
      detailOrigin: { originViewKey: "history" },
    };

    const { result } = renderHook(() => useRouteStateBridge(deps));

    expect(deps.setActiveSection).not.toHaveBeenCalled();
    expect(result.current.resolvedActiveSection).toBe("Historial");
  });

  it("en feed detail desde trend conserva Explorar y trend activo", () => {
    const deps = {
      navigationFacade: {
        normalizePath: (path) => path,
        getRouteState: () => ({
          routeKey: "home",
          sectionId: "Inicio",
          path: "/post/post-22",
          params: { postId: "post-22" },
          detailOrigin: { originViewKey: "trend-react" },
        }),
      },
      pathname: "/post/post-22",
      isAuthenticated: true,
      activeSection: "Explorar",
      activeTrendId: null,
      setActiveSection: jest.fn(),
      setActiveTrendId: jest.fn(),
      hydrateProfileRoute: jest.fn(),
      resetProfileNavigation: jest.fn(),
      detailOrigin: { originViewKey: "trend-react" },
    };

    const { result } = renderHook(() => useRouteStateBridge(deps));

    expect(result.current.resolvedActiveSection).toBe("Explorar");
    expect(deps.setActiveTrendId).toHaveBeenCalledWith("react");
  });


  it("no hidrata ni cambia sección mientras ownership de feed detail está unresolved", () => {
    const deps = {
      navigationFacade: {
        normalizePath: (path) => path,
        getRouteState: () => ({
          routeKey: "feed-detail",
          sectionId: "Inicio",
          path: "/post/post-77",
          params: { postId: "post-77" },
          detailOrigin: null,
        }),
      },
      pathname: "/post/post-77",
      isAuthenticated: true,
      activeSection: null,
      activeTrendId: null,
      activeProfileHandle: null,
      setActiveSection: jest.fn(),
      setActiveTrendId: jest.fn(),
      hydrateProfileRoute: jest.fn(),
      resetProfileNavigation: jest.fn(),
      detailOrigin: null,
    };

    renderHook(() => useRouteStateBridge(deps));

    expect(deps.setActiveSection).not.toHaveBeenCalled();
    expect(deps.hydrateProfileRoute).not.toHaveBeenCalled();
    expect(deps.setActiveTrendId).not.toHaveBeenCalled();
  });

  it("rehidrata perfil una sola vez por identidad de ruta", () => {
    const deps = {
      navigationFacade: {
        normalizePath: (path) => path,
        getRouteState: () => ({ routeKey: "profile:@tu_redaccion", sectionId: "Perfil", params: { handle: "@tu_redaccion" } }),
      },
      pathname: "/@tu_redaccion",
      isAuthenticated: true,
      activeSection: "Perfil",
      activeTrendId: null,
      setActiveSection: jest.fn(),
      setActiveTrendId: jest.fn(),
      hydrateProfileRoute: jest.fn(),
      resetProfileNavigation: jest.fn(),
    };

    const { rerender } = renderHook((props) => useRouteStateBridge(props), { initialProps: deps });
    rerender(deps);

    expect(deps.hydrateProfileRoute).toHaveBeenCalledTimes(1);
  });

});
