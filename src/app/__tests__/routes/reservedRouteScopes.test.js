import {
  resolveReservedScopePath,
  resolveReservedScopeTabPath,
} from "../../routes/reservedRouteScopes";

describe("reservedRouteScopes", () => {
  it("resuelve rutas canónicas para scopes reservados de primer nivel", () => {
    expect(resolveReservedScopePath("home")).toBe("/home");
    expect(resolveReservedScopePath("notifications")).toBe("/notifications");
    expect(resolveReservedScopePath("legacy")).toBe("/legacy");
  });

  it("no considera rutas de detalle incompletas como scopes reservados", () => {
    expect(resolveReservedScopePath("news")).toBeNull();
    expect(resolveReservedScopePath("opinion")).toBeNull();
  });

  it("resuelve tabs reservados de manera normalizada", () => {
    expect(resolveReservedScopeTabPath("home", "forums")).toBe("/home/tabs/forums");
    expect(resolveReservedScopeTabPath("forums", "para-ti")).toBe("/forums/tabs/suggested");
  });
});
