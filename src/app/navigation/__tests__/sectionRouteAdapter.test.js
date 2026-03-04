jest.mock("react-router-dom", () => ({
  matchPath: (pattern, pathname) => {
    const clean = (value) => value.replace(/^\/+|\/+$/g, "");
    const patternParts = clean(pattern).split("/").filter(Boolean);
    const pathParts = clean(pathname).split("/").filter(Boolean);

    const params = {};
    let i = 0;

    for (; i < patternParts.length; i += 1) {
      const token = patternParts[i];
      const pathToken = pathParts[i];

      if (token.endsWith("?")) {
        const paramName = token.slice(1, -1);
        if (pathToken) params[paramName] = pathToken;
        continue;
      }

      if (token.startsWith(":")) {
        if (!pathToken) return null;
        params[token.slice(1)] = pathToken;
        continue;
      }

      if (token !== pathToken) {
        return null;
      }
    }

    if (pathParts.length > patternParts.length) {
      return null;
    }

    return { params };
  },
}), { virtual: true });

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
