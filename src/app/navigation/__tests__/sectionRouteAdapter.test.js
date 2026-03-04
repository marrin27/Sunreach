import { getPathFromSection, getRouteStateFromPath, normalizeAppPath } from "../sectionRouteAdapter";
import { ROUTE_SECTION_IDS } from "../routes.config";

describe("sectionRouteAdapter", () => {
  it("normaliza la raíz hacia /home", () => {
    expect(normalizeAppPath("/")).toBe("/home");
  });

  it("resuelve estado de ruta para detalle de trend", () => {
    const routeState = getRouteStateFromPath("/explorar/trend/trend-99");

    expect(routeState.sectionId).toBe(ROUTE_SECTION_IDS.EXPLORAR);
    expect(routeState.routeKey).toBe("trend-trend-99");
    expect(routeState.params).toEqual({ trendId: "trend-99" });
    expect(routeState.path).toBe("/explorar/trend/trend-99");
  });

  it("resuelve perfil y tab desde la URL", () => {
    const routeState = getRouteStateFromPath("/perfil/@alicia/posts");

    expect(routeState.sectionId).toBe(ROUTE_SECTION_IDS.PERFIL);
    expect(routeState.routeKey).toBe("profile:@alicia");
    expect(routeState.params).toEqual({ handle: "@alicia", tab: "posts" });
    expect(routeState.path).toBe("/perfil/@alicia/posts");
  });

  it("construye la ruta de perfil para handle y tab", () => {
    const path = getPathFromSection(ROUTE_SECTION_IDS.PERFIL, {
      profileHandle: "maria",
      profileTab: "likes",
    });

    expect(path).toBe("/perfil/@maria/likes");
  });

  it("construye la ruta base de listas", () => {
    expect(getPathFromSection(ROUTE_SECTION_IDS.LISTAS)).toBe("/listas");
  });
});
