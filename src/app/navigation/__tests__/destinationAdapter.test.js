describe("destinationAdapter", () => {
  it("resuelve ids y aliases hacia destinationId", () => {
    const { resolveDestinationId } = require("../adapters/destinationAdapter");

    expect(resolveDestinationId("home")).toBe("home");
    expect(resolveDestinationId("Inicio")).toBe("home");
    expect(resolveDestinationId("Más")).toBe("more");
    expect(resolveDestinationId("  following  ")).toBe("following");
    expect(resolveDestinationId("profile")).toBe("profile");
    expect(resolveDestinationId("Perfil")).toBe("profile");
    expect(resolveDestinationId("desconocido")).toBeNull();
  });

  it("obtiene sección a partir de destination", () => {
    const { sectionFromDestination } = require("../adapters/destinationAdapter");

    expect(sectionFromDestination("home")).toBe("Inicio");
    expect(sectionFromDestination("Foros")).toBe("Foros");
    expect(sectionFromDestination("profile")).toBe("Perfil");
    expect(sectionFromDestination("more")).toBeNull();
  });

  it("lanza error cuando hay aliases duplicados", () => {
    jest.isolateModules(() => {
      jest.doMock("../config/routes.config", () => ({
        ROUTE_REGISTRY: [
          { uiDestination: "home", sectionId: "Inicio", isSectionRoot: true },
          { uiDestination: "foros", sectionId: "Inicio", isSectionRoot: true },
        ],
      }));

      expect(() => require("../adapters/destinationAdapter")).toThrow(
        "[destinationAdapter] Duplicate destination alias: Inicio",
      );

      jest.dontMock("../config/routes.config");
    });
  });
});
