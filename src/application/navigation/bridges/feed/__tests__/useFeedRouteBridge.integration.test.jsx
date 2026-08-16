import { act, renderHook } from "@testing-library/react";

import useFeedRouteBridge from "../useFeedRouteBridge";

const mockNavigate = jest.fn();
let mockLocation = { pathname: "/home", search: "" };

jest.mock("@/application/routing/clientNavigation", () => ({
  useClientNavigate: () => mockNavigate,
  useClientLocation: () => ({ ...mockLocation, state: null }),
}));

describe("useFeedRouteBridge view integration", () => {
  beforeEach(() => {
    mockNavigate.mockClear();
    jest.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
      callback();
      return 0;
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  const cases = [
    { view: "Home", pathname: "/home", search: "" },
    { view: "Forums", pathname: "/forums", search: "" },
    { view: "ForumsDetail", pathname: "/forums/forum-1/tabs/news", search: "" },
    { view: "History", pathname: "/history/tabs/news", search: "" },
    { view: "Lists", pathname: "/lists", search: "" },
    { view: "Explore/SearchResults", pathname: "/explore", search: "?q=ia" },
    { view: "TrendDetail", pathname: "/explore/trend/trend-1", search: "" },
    { view: "Notifications", pathname: "/notifications/tabs/all", search: "" },
    { view: "ProfileTimeline", pathname: "/u/tu_redaccion/tabs/news", search: "" },
  ];

  it.each(cases)("$view: closing media viewer restores previous route and scroll", ({ pathname, search }) => {
    mockLocation = { pathname, search };
    const scrollContainerRef = { current: { scrollTop: 412 } };
    const latestScrollTopRef = { current: 412 };

    const { result } = renderHook(() =>
      useFeedRouteBridge({
        selectedNewsId: "news-1",
        scrollContainerRef,
        latestScrollTopRef,
        selectedEntityType: "news",
        routeContext: { handle: "tu_redaccion", scopeType: "handle" },
      })
    );

    act(() => {
      result.current.handleMediaViewerRouteChange("news-1-media-main");
    });

    expect(mockNavigate).toHaveBeenLastCalledWith(
      expect.stringContaining("/u/tu_redaccion/news/news-1/photo/news-1-media-main?nonMediaReturnTo=")
    );

    act(() => {
      result.current.handleMediaViewerRouteClose();
    });

    expect(mockNavigate).toHaveBeenLastCalledWith(`${pathname}${search}`, { replace: true });
    expect(scrollContainerRef.current.scrollTop).toBe(412);
  });

  it("does not restore scroll when the return route does not match the captured origin", () => {
    mockLocation = { pathname: "/home", search: "?tab=latest" };
    const scrollContainerRef = { current: { scrollTop: 200 } };

    const { result, rerender } = renderHook(
      ({ selectedNewsId }) =>
        useFeedRouteBridge({
          selectedNewsId,
          selectedEntityType: "news",
          scrollContainerRef,
          latestScrollTopRef: { current: 200 },
          routeContext: { handle: "tu_redaccion", scopeType: "handle" },
        }),
      {
        initialProps: {
          selectedNewsId: "news-1",
        },
      }
    );

    act(() => {
      result.current.handleMediaViewerRouteChange("news-1-media-main");
    });

    mockLocation = { pathname: "/u/tu_redaccion/news/news-2/photo/news-1-media-main", search: "" };
    scrollContainerRef.current.scrollTop = 0;
    rerender({ selectedNewsId: "news-2" });

    act(() => {
      result.current.handleMediaViewerRouteClose();
    });

    expect(scrollContainerRef.current.scrollTop).toBe(0);
    expect(mockNavigate).toHaveBeenLastCalledWith("/home?tab=latest", {
      replace: true,
    });
  });

  it("preserves scope on close fallback when there is no returnTo in current route", () => {
    mockLocation = { pathname: "/u/radardeportivo/news/news-1", search: "" };

    const { result } = renderHook(() =>
      useFeedRouteBridge({
        selectedNewsId: "news-1",
        selectedEntityType: "news",
      })
    );

    act(() => {
      result.current.handleMediaViewerRouteClose();
    });

    expect(mockNavigate).toHaveBeenLastCalledWith("/u/radardeportivo/news/news-1", {
      replace: true,
    });
  });

  it("preserves forum scope when closing media", () => {
    mockLocation = { pathname: "/f/alertas+urbanas+en+tiempo+real/news/news-1", search: "" };

    const { result } = renderHook(() =>
      useFeedRouteBridge({
        selectedNewsId: "news-1",
        selectedEntityType: "news",
      })
    );

    act(() => {
      result.current.handleMediaViewerRouteClose();
    });

    expect(mockNavigate).toHaveBeenLastCalledWith("/f/alertas+urbanas+en+tiempo+real/news/news-1", {
      replace: true,
    });
  });
});