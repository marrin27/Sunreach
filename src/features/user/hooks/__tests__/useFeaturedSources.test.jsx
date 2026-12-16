import { renderHook, waitFor } from "@testing-library/react";
import { StrictMode } from "react";
import { FeaturedSourcesProvider, useFeaturedSources } from "@/features/user";
import { listFeaturedSources } from "@/features/user/repositories";

jest.mock("@/application/auth/useAuthenticatedUser", () => ({
  useAuthenticatedUser: () => ({ id: "owner-1" }),
}));

jest.mock("@/features/user/repositories", () => ({
  listFeaturedSources: jest.fn(),
}));

describe("useFeaturedSources", () => {
  afterEach(() => {
    jest.clearAllMocks();
    jest.restoreAllMocks();
  });

  it("loads profiles from the featured sources repository", async () => {
    const sources = [{ id: "user-1", handle: "@reader", displayName: "Reader" }];
    listFeaturedSources.mockResolvedValue(sources);

    const { result } = renderHook(() => useFeaturedSources());

    await waitFor(() => {
      expect(result.current.featuredSources).toEqual(sources);
    });
    expect(result.current.error).toBe(false);
    expect(listFeaturedSources).toHaveBeenCalledTimes(1);
  });

  it("shares one loaded selection between consumers in the provider", async () => {
    const sources = [{ id: "user-1", handle: "@reader", displayName: "Reader" }];
    listFeaturedSources.mockResolvedValue(sources);
    const wrapper = ({ children }) => (
      <StrictMode>
        <FeaturedSourcesProvider>{children}</FeaturedSourcesProvider>
      </StrictMode>
    );

    const { result } = renderHook(
      () => [useFeaturedSources(), useFeaturedSources()],
      { wrapper }
    );

    await waitFor(() => {
      expect(result.current[0].featuredSources).toEqual(sources);
    });
    expect(result.current[1].featuredSources).toEqual(sources);
    expect(listFeaturedSources).toHaveBeenCalledTimes(1);
  });

  it("exposes a visible error state when loading fails", async () => {
    const expectedError = new Error("backend unavailable");
    const consoleError = jest.spyOn(console, "error").mockImplementation(() => {});
    listFeaturedSources.mockRejectedValue(expectedError);

    const { result } = renderHook(() => useFeaturedSources());

    await waitFor(() => {
      expect(result.current.error).toBe(true);
    });
    expect(result.current.featuredSources).toEqual([]);
    expect(consoleError).toHaveBeenCalledWith(
      "Featured sources failed to load",
      expectedError
    );
  });
});
