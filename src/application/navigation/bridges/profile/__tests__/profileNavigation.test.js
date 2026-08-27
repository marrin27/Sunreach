import {
  buildAuthenticatedProfileNavigationPath,
  buildProfileNavigationPath,
} from "../profileNavigation";

describe("buildProfileNavigationPath", () => {
  it("includes returnTo with the current route when opening a profile", () => {
    const path = buildProfileNavigationPath(
      { handle: "@radardeportivo" },
      { currentPath: "/history/tabs/news" }
    );

    expect(path).toBe("/u/radardeportivo?returnTo=%2Fhistory%2Ftabs%2Fnews");
  });

  it("keeps userId so backend feed profiles load their endpoint", () => {
    const path = buildProfileNavigationPath(
      { handle: "@metropolitana24h", authorId: "user-backend-24" },
      { currentPath: "/history/tabs/news" }
    );

    expect(path).toBe("/u/metropolitana24h?returnTo=%2Fhistory%2Ftabs%2Fnews");
  });

  it("does not send local fixture ids to the backend users endpoint", () => {
    const path = buildProfileNavigationPath(
      { id: "sevilla-mueve", handle: "@sevillamueve" },
      { currentPath: "/forums" }
    );

    expect(path).toBe("/u/sevillamueve?returnTo=%2Fforums");
  });

  it("builds the own profile route with the auth backend id", () => {
    const path = buildAuthenticatedProfileNavigationPath({
      id: "575e8f13e45c19f089180676",
      handle: "@BilbaoVigilante",
    });

    expect(path).toBe("/u/bilbaovigilante");
  });
});
