import { createNavigationFacade } from "../facade/navigationFacade";

describe("navigationFacade smoke", () => {
  it("goToSection genera path y navega", () => {
    const navigateToPath = jest.fn();
    const facade = createNavigationFacade({ navigateToPath });

    const result = facade.goToSection("Inicio");

    expect(result.sectionId).toBe("Inicio");
    expect(navigateToPath).toHaveBeenCalledWith("/home", undefined);
  });

  it("openProfile soporta tab opcional", () => {
    const navigateToPath = jest.fn();
    const facade = createNavigationFacade({ navigateToPath });

    facade.openProfile("@tu_redaccion", "posts");

    expect(navigateToPath).toHaveBeenCalledWith("/@tu_redaccion/tab/posts", undefined);
  });

  it("openTrend + closeFeed delegan en rutas/contrato", () => {
    const navigateToPath = jest.fn();
    const facade = createNavigationFacade({
      navigateToPath,
      getViewState: jest.fn((_, fallback) => fallback),
      rememberViewState: jest.fn(),
    });

    facade.openTrend("react");
    facade.closeFeed({ fallbackPath: "/home" });

    expect(navigateToPath).toHaveBeenCalledWith("/explorar/trend/react", undefined);
    expect(navigateToPath).toHaveBeenCalledWith("/home", { replace: true });
  });
});
