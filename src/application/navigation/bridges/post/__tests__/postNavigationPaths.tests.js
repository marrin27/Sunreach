import { resolveDetailBackPath, resolveDetailBackPathFromSearchParams } from "../postNavigationPaths";
import { ROUTE_PATHS } from "@/application/routing/paths";

describe("postNavigationPaths", () => {
  describe("resolveDetailBackPath", () => {
    it("prioritizes nonMediaReturnTo over returnTo", () => {
      const result = resolveDetailBackPath({
        nonMediaReturnTo: "/u/radardeportivo/news/news-1",
        returnTo: "/home",
      });

      expect(result).toBe("/u/radardeportivo/news/news-1");
    });

    it("falls back to returnTo when nonMediaReturnTo is not valid", () => {
      const result = resolveDetailBackPath({
        nonMediaReturnTo: "javascript:alert(1)",
        returnTo: "/home",
      });

      expect(result).toBe("/home");
    });

    it("falls back to fallbackPath when neither candidate is valid", () => {
      const result = resolveDetailBackPath({
        nonMediaReturnTo: null,
        returnTo: "//evil.example",
        fallbackPath: "/explore",
      });

      expect(result).toBe("/explore");
    });

    it("uses ROUTE_PATHS.home as the default fallback", () => {
      expect(resolveDetailBackPath({ nonMediaReturnTo: null, returnTo: null })).toBe(ROUTE_PATHS.home);
    });
  });

  describe("resolveDetailBackPathFromSearchParams", () => {
    it("reads nonMediaReturnTo/returnTo from a search params object", () => {
      const result = resolveDetailBackPathFromSearchParams({
        nonMediaReturnTo: "/u/radardeportivo/news/news-1",
        returnTo: "/home",
      });

      expect(result).toBe("/u/radardeportivo/news/news-1");
    });

    it("returns the fallback when searchParams is null", () => {
      expect(resolveDetailBackPathFromSearchParams(null, "/explore")).toBe("/explore");
    });
  });
});