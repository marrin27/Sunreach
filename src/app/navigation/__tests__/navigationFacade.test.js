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

  it("openTrend navega y closeFeed sin origin no navega", () => {
    const navigateToPath = jest.fn();
    const facade = createNavigationFacade({ navigateToPath });

    facade.openTrend("react");
    const fallbackPath = facade.closeFeed({ fallbackPath: "/home" });

    expect(fallbackPath).toBeNull();
    expect(navigateToPath).toHaveBeenCalledTimes(1);
    expect(navigateToPath).toHaveBeenNthCalledWith(1, "/explorar/trend/react", undefined);
  });

  it("openFeed usa rutas canónicas de feed", () => {
    const navigateToPath = jest.fn();
    const getViewState = jest.fn(() => ({ scrollTop: 12 }));
    const facade = createNavigationFacade({ navigateToPath, getViewState, rememberViewState: jest.fn() });

    facade.openFeed(
      { entityType: "post", entity: { id: "post-1" }, options: { mediaId: "media-1" } },
      { activeSection: "Foros" }
    );

    expect(navigateToPath).toHaveBeenCalledWith(
      "/post/post-1?media=media-1",
      expect.objectContaining({ state: expect.any(Object) })
    );
  });

});
