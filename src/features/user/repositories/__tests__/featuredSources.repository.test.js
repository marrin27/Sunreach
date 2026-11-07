jest.mock("@/api/apiRepository", () => ({
  isArrayPayload: (data) => Array.isArray(data),
  isObjectPayload: (data) => data && typeof data === "object" && !Array.isArray(data),
  resolveApiOrMock: jest.fn(({ mockResolver }) => Promise.resolve(mockResolver())),
}));

import { resolveApiOrMock } from "@/api/apiRepository";
import { getAllUsers } from "../selectors";
import { getFeaturedSources, listFeaturedSources } from "../featuredSources.repository";

describe("getFeaturedSources", () => {
  it("selects three distinct users from the registered user collection", () => {
    const sources = getFeaturedSources();
    const registeredHandles = new Set(getAllUsers().map((user) => user.handle));

    expect(sources).toHaveLength(3);
    expect(new Set(sources.map((source) => source.handle)).size).toBe(3);
    sources.forEach((source) => {
      expect(registeredHandles.has(source.handle)).toBe(true);
    });
  });

  it("hydrates source identities", () => {
    getFeaturedSources().forEach((source) => {
      expect(source.displayName).toBeTruthy();
      expect(source.handle).toBeTruthy();
    });
  });

  it("uses its own API domain", async () => {
    await expect(listFeaturedSources()).resolves.toHaveLength(3);
    expect(resolveApiOrMock).toHaveBeenCalledWith(
      expect.objectContaining({
        path: "/featured-sources",
        domain: "featuredSources",
      })
    );
  });
});
