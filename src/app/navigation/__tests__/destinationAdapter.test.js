describe("destinationAdapter", () => {
  it("resuelve ids y aliases hacia destinationId", () => {
    const { resolveDestinationId } = require("../destinationAdapter");

    expect(resolveDestinationId("home")).toBe("home");
    expect(resolveDestinationId("Inicio")).toBe("home");
    expect(resolveDestinationId("Más")).toBe("more");
    expect(resolveDestinationId("  following  ")).toBe("following");
    expect(resolveDestinationId("desconocido")).toBeNull();
  });

  it("obtiene sección a partir de destination", () => {
    const { sectionFromDestination } = require("../destinationAdapter");

    expect(sectionFromDestination("home")).toBe("Inicio");
    expect(sectionFromDestination("Foros")).toBe("Foros");
    expect(sectionFromDestination("more")).toBeNull();
  });

  it("lanza error cuando hay aliases duplicados", () => {
    jest.isolateModules(() => {
      jest.doMock("../routes.config", () => ({
        ROUTE_REGISTRY: [
          { uiDestination: "home", sectionId: "Inicio" },
          { uiDestination: "foros", sectionId: "Inicio" },
        ],
      }));

      expect(() => require("../destinationAdapter")).toThrow(
        "[destinationAdapter] Duplicate destination alias: Inicio",
      );

      jest.dontMock("../routes.config");
    });
  });
});
