import { resolveScopeContext } from "../scopedRouteUtils";

describe("scopedRouteUtils", () => {
  it("acepta handles registrados", () => {
    const scopeContext = resolveScopeContext("@radardeportivo");

    expect(scopeContext).toEqual({
      scopeType: "profile",
      scopeSegment: "@radardeportivo",
      handle: "@radardeportivo",
    });
  });

  it("rechaza handles no registrados", () => {
    expect(resolveScopeContext("@metropolitana24h")).toBeNull();
  });
});
