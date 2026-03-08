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
});
