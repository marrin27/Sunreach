import { buildProfileNavigationPath } from "../profileNavigation";

describe("buildProfileNavigationPath", () => {
  it("incluye returnTo con la ruta actual al abrir un perfil", () => {
    const path = buildProfileNavigationPath(
      { handle: "@radardeportivo" },
      { currentPath: "/history/tabs/news" }
    );

    expect(path).toBe("/@radardeportivo?returnTo=%2Fhistory%2Ftabs%2Fnews");
  });

  it("rechaza handles no registrados para evitar rutas ambiguas", () => {
    const path = buildProfileNavigationPath(
      { handle: "@metropolitana24h" },
      { currentPath: "/history/tabs/news" }
    );

    expect(path).toBeNull();
  });
});
