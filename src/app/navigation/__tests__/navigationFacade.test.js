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

  it("openTrend navega y closeFeed devuelve fallback sin navegación", () => {
    const navigateToPath = jest.fn();
    const facade = createNavigationFacade({ navigateToPath });

    facade.openTrend("react");
    const fallbackPath = facade.closeFeed({ fallbackPath: "/home" });

    expect(fallbackPath).toBe("/home");
    expect(navigateToPath).toHaveBeenCalledTimes(1);
    expect(navigateToPath).toHaveBeenCalledWith("/explorar/trend/react", undefined);
  });
});
