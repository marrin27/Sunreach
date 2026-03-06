import { createAppShellChildRoutes } from "../routes";
import { APP_ROUTES } from "../navigation/config/routes.config";

describe("routes integration", () => {
  it("enlaza todas las rutas de APP_ROUTES en el árbol del AppShell", () => {
    const routeElements = {
      home: "home",
      explorar: "explorar",
      trendDetail: "trendDetail",
      foros: "foros",
      siguiendo: "siguiendo",
      historial: "historial",
      notificaciones: "notificaciones",
      listas: "listas",
      perfil: "perfil",
      postDetail: "postDetail",
    };

    const childRoutes = createAppShellChildRoutes(routeElements);

    expect(childRoutes.map((route) => route.path)).toEqual(
      APP_ROUTES.map((route) => (route.path.startsWith("/") ? route.path.slice(1) : route.path)),
    );
  });

  it("incluye rutas de tab para estados navegables por URL", () => {
    const paths = APP_ROUTES.map((route) => route.path);

    expect(paths).toEqual(
      expect.arrayContaining([
        "/foros/tab/:tab",
        "/historial/tab/:tab",
        "/notificaciones/tab/:tab",
        "/news/:newsId",
      ]),
    );
  });
});
