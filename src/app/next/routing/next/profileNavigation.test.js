import { buildProfileNavigationPath } from "./profileNavigation";

describe("buildProfileNavigationPath", () => {
  it("incluye returnTo con la ruta actual al abrir un perfil", () => {
    const path = buildProfileNavigationPath(
      { handle: "@radardeportivo" },
      { currentPath: "/history/tabs/news" }
    );

    expect(path).toBe("/@radardeportivo?returnTo=%2Fhistory%2Ftabs%2Fnews");
  });
});

