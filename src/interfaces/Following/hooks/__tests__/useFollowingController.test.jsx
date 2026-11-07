import { renderHook } from "@testing-library/react";
import { AppShellProvider } from "@/application/appShell/context/AppShellContext";
import { ViewStateScopeProvider } from "@/application/state/context/ViewStateScopeContext";
import useFollowingController from "../useFollowingController";

jest.mock("@/features/user", () => ({
  useFeaturedSources: () => ({
    featuredSources: [
      { id: "source-1", handle: "source-one", displayName: "Source One" },
      { id: "source-2", handle: "source-two", displayName: "Source Two" },
      { id: "source-3", handle: "source-three", displayName: "Source Three" },
    ],
    error: false,
  }),
}));

describe("useFollowingController", () => {
  it("uses the shared featured source selection in the Following aside", () => {
    const appShellValue = {
      onNavigateSection: jest.fn(),
      onLogout: jest.fn(),
      onRequestAddPost: jest.fn(),
      onOpenProfile: jest.fn(),
      onSubmitGlobalSearch: jest.fn(),
    };
    const wrapper = ({ children }) => (
      <AppShellProvider value={appShellValue}>
        <ViewStateScopeProvider value={{}}>{children}</ViewStateScopeProvider>
      </AppShellProvider>
    );

    const { result } = renderHook(() => useFollowingController(), { wrapper });

    expect(result.current.featuredSources).toHaveLength(3);
    expect(result.current.featuredSourcesError).toBe(false);
  });
});
