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
    expect(deps.setActiveTrendId).toHaveBeenCalledWith(null);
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

    expect(deps.setActiveSection).toHaveBeenCalledWith("Historial");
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
});
