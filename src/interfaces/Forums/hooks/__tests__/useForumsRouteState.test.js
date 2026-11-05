import { act, renderHook } from "@testing-library/react";
import useForumsRouteState from "../useForumsRouteState";

jest.mock("@/features/forums/repositories", () => ({
  getForumByRouteOrId: (id) => (id === "known-forum" ? { id: "known-forum" } : null),
}));

function renderRouteState(overrides = {}) {
  const params = {
    setActiveForumId: jest.fn(),
    setActiveTab: jest.fn(),
    setSearchValue: jest.fn(),
    setSubmittedSearchQuery: jest.fn(),
    setActiveTopicFilter: jest.fn(),
    rememberForumsState: jest.fn(),
    onForumRouteChange: jest.fn(() => true),
    onTabRouteChange: jest.fn(),
    onSearchRouteChange: jest.fn(),
    activeTopicFilter: "for-you",
    ...overrides,
  };
  const { result } = renderHook(() => useForumsRouteState(params));
  return { result, params };
}

describe("useForumsRouteState forum detail", () => {
  it("remembers the view before navigating to the forum", () => {
    const { result, params } = renderRouteState();

    act(() => result.current.handleOpenForumDetail("known-forum"));

    expect(params.rememberForumsState).toHaveBeenCalledWith(
      { activeForumId: "known-forum", selectedNewsId: null, selectedOpinionId: null },
      { markRemembered: true }
    );
    expect(params.onForumRouteChange).toHaveBeenCalledWith("known-forum");
    expect(params.rememberForumsState.mock.invocationCallOrder[0]).toBeLessThan(
      params.onForumRouteChange.mock.invocationCallOrder[0]
    );
  });

  it("does not set local state when the route navigates to the forum", () => {
    const { result, params } = renderRouteState();

    act(() => result.current.handleOpenForumDetail("known-forum"));

    expect(params.setActiveForumId).not.toHaveBeenCalled();
  });

  it("falls back to local state when the route callback does not navigate", () => {
    const { result, params } = renderRouteState({ onForumRouteChange: jest.fn(() => false) });

    act(() => result.current.handleOpenForumDetail("known-forum"));

    expect(params.setActiveForumId).toHaveBeenCalledWith("known-forum");
  });

  it("ignores forums that cannot be resolved", () => {
    const { result, params } = renderRouteState();

    act(() => result.current.handleOpenForumDetail("unknown-forum"));

    expect(params.rememberForumsState).not.toHaveBeenCalled();
    expect(params.onForumRouteChange).not.toHaveBeenCalled();
  });

  it("does not set local state when closing through the route", () => {
    const { result, params } = renderRouteState();

    act(() => result.current.handleCloseForumDetail());

    expect(params.onForumRouteChange).toHaveBeenCalledWith(null);
    expect(params.setActiveForumId).not.toHaveBeenCalled();
    expect(params.rememberForumsState).toHaveBeenCalledWith(
      { activeForumId: null, selectedNewsId: null, selectedOpinionId: null },
      { markRemembered: true }
    );
  });

  it("falls back to local state when closing without navigation", () => {
    const { result, params } = renderRouteState({ onForumRouteChange: jest.fn(() => false) });

    act(() => result.current.handleCloseForumDetail());

    expect(params.setActiveForumId).toHaveBeenCalledWith(null);
  });
});
