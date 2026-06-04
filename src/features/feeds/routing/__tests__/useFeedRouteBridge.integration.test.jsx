import { act, renderHook } from "@testing-library/react";

import useFeedRouteBridge from "../useFeedRouteBridge";

const mockNavigate = jest.fn();
let mockLocation = { pathname: "/home", search: "" };

jest.mock("@/application/navigation/clientNavigation", () => ({
  useClientNavigate: () => mockNavigate,
  useClientLocation: () => ({ ...mockLocation, state: null }),
}));

describe("useFeedRouteBridge integración por vista", () => {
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
    { view: "Foros", pathname: "/forums", search: "" },
    { view: "ForosDetail", pathname: "/forums/forum-1/tabs/news", search: "" },
    { view: "Historial", pathname: "/history/tabs/news", search: "" },
    { view: "Listas", pathname: "/lists", search: "" },
    { view: "Explore/SearchResults", pathname: "/explore", search: "?q=ia" },
    { view: "TrendDetail", pathname: "/explore/trend/trend-1", search: "" },
    { view: "Notificaciones", pathname: "/notifications/tabs/all", search: "" },
    { view: "ProfileTimeline", pathname: "/@tu_redaccion/tabs/news", search: "" },
  ];

  it.each(cases)("$view: cierre de media viewer restaura ruta y scroll previos", ({ view, pathname, search }) => {
    mockLocation = { pathname, search };
    const scrollContainerRef = { current: { scrollTop: 412 } };
    const latestScrollTopRef = { current: 412 };

    const closeFeedMedia = jest.fn();
    const { result } = renderHook(() =>
      useFeedRouteBridge({
        selectedNewsId: "news-1",
        scrollContainerRef,
        latestScrollTopRef,
        closeFeedMedia,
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

    expect(closeFeedMedia).toHaveBeenCalledWith(
      expect.objectContaining({ fallbackPath: `${pathname}${search}` })
    );
    expect(scrollContainerRef.current.scrollTop).toBe(412);
    expect(mockNavigate).toHaveBeenCalledWith(
      expect.stringContaining("/u/tu_redaccion/news/news-1/photo/news-1-media-main?nonMediaReturnTo=")
    );
  });

  it("no restaura scroll cuando la ruta de retorno no coincide con el origen capturado", () => {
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

  it("preserva scope en fallback de cierre cuando no hay returnTo en la ruta actual", () => {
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

  it("preserva scope de foro al cerrar media", () => {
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
