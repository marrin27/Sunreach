import {
  buildPathFromLegacyOrigin,
  normalizeLegacyPath,
  resolveLegacyOriginViewKey,
} from "../legacyFeedNavigation";

describe("legacyFeedNavigation helpers", () => {
  it("resuelve originViewKey legacy por sección activa", () => {
    expect(resolveLegacyOriginViewKey("Inicio")).toBe("home");
    expect(resolveLegacyOriginViewKey("Explorar", null, "1")).toBe("trend-1");
    expect(resolveLegacyOriginViewKey("Perfil", "@tu_redaccion")).toBe("profile:@tu_redaccion");
  });

  it("reconstruye rutas legacy por snapshot", () => {
    expect(buildPathFromLegacyOrigin("foros", { activeTab: "mis-foros" })).toBe("/foros/tab/mis-foros");
    expect(buildPathFromLegacyOrigin("lists", { activeListId: "lista-1" })).toBe("/listas/lista-1");
    expect(buildPathFromLegacyOrigin("profile:@tu_redaccion", { activeTab: "news" })).toBe("/@tu_redaccion/tab/news");
  });

  it("normaliza fallbacks de path legacy", () => {
    expect(normalizeLegacyPath("explorar", "/home")).toBe("/explorar");
    expect(normalizeLegacyPath("", "/home")).toBe("/home");
  });
});
