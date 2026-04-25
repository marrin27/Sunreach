import { resolveScopeContext } from "./scopedRouteUtils";

describe("scopedRouteUtils", () => {
  it("acepta handles no registrados para evitar 404 en perfiles/feed scoped de datos hidratados", () => {
    const scopeContext = resolveScopeContext("@metropolitana24h");

    expect(scopeContext).toEqual({
      scopeType: "profile",
      scopeSegment: "@metropolitana24h",
      handle: "@metropolitana24h",
    });
  });
});

