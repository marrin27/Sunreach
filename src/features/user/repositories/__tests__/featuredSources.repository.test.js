import http from "@/api/httpClient";
import { listFeaturedSources } from "../featuredSources.repository";

jest.mock("@/api/httpClient", () => ({
  __esModule: true,
  default: { get: jest.fn() },
}));

const VALID_SOURCE = {
  id: "user-1",
  handle: "reporter",
  displayName: "Reporter One",
  initials: "RO",
  avatarUrl: null,
  bio: "",
};

describe("listFeaturedSources", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("loads featured sources from the backend", async () => {
    http.get.mockResolvedValue([VALID_SOURCE]);

    await expect(listFeaturedSources()).resolves.toEqual([VALID_SOURCE]);
    expect(http.get).toHaveBeenCalledWith("/featured-sources");
  });

  it("rejects a payload that is not an array", async () => {
    http.get.mockResolvedValue({ items: [VALID_SOURCE] });

    await expect(listFeaturedSources()).rejects.toThrow("Invalid API response");
  });

  it("rejects a source with missing fields", async () => {
    http.get.mockResolvedValue([{ id: "user-1", handle: "reporter" }]);

    await expect(listFeaturedSources()).rejects.toThrow("Invalid API response");
  });
});
