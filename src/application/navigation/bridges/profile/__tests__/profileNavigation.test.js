import {
  buildAuthenticatedProfileNavigationPath,
  buildProfileNavigationPath,
} from "../profileNavigation";

describe("buildProfileNavigationPath", () => {
  it("incluye returnTo con la ruta actual al abrir un perfil", () => {
    const path = buildProfileNavigationPath(
      { handle: "@radardeportivo" },
      { currentPath: "/history/tabs/news" }
    );

    expect(path).toBe("/u/radardeportivo?returnTo=%2Fhistory%2Ftabs%2Fnews");
  });

  it("mantiene userId para que perfiles de feeds backend carguen su endpoint", () => {
    const path = buildProfileNavigationPath(
      { handle: "@metropolitana24h", authorId: "user-backend-24" },
      { currentPath: "/history/tabs/news" }
    );

    expect(path).toBe(
      "/u/metropolitana24h?userId=user-backend-24&returnTo=%2Fhistory%2Ftabs%2Fnews"
    );
  });

  it("no manda ids locales de fixtures al endpoint backend de users", () => {
    const path = buildProfileNavigationPath(
      { id: "sevilla-mueve", handle: "@sevillamueve" },
      { currentPath: "/forums" }
    );

    expect(path).toBe("/u/sevillamueve?returnTo=%2Fforums");
  });

  it("construye la ruta de perfil propio con el id backend de auth", () => {
    const path = buildAuthenticatedProfileNavigationPath({
      id: "575e8f13e45c19f089180676",
      handle: "@BilbaoVigilante",
    });

    expect(path).toBe("/u/bilbaovigilante?userId=575e8f13e45c19f089180676");
  });
});
