import { act, renderHook } from "@testing-library/react";

import useFeedRouteBridge from "../useFeedRouteBridge";

const mockNavigate = jest.fn();
let mockLocation = { pathname: "/home", search: "" };

jest.mock("../../navigation/clientRouter", () => ({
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
    { view: "ForosDetail", pathname: "/forums/news/forum-1", search: "" },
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
      })
    );

    act(() => {
      result.current.handleMediaViewerRouteChange("news-1-media-main");
    });

    expect(mockNavigate).toHaveBeenLastCalledWith(
      "/news/news-1/photo/news-1-media-main",
      expect.any(Object)
    );

    act(() => {
      result.current.handleMediaViewerRouteClose();
    });

    expect(closeFeedMedia).toHaveBeenCalledWith(
      expect.objectContaining({ fallbackPath: `${pathname}${search}` })
    );
    expect(scrollContainerRef.current.scrollTop).toBe(412);
    expect(mockNavigate).toHaveBeenCalledWith("/news/news-1/photo/news-1-media-main", expect.any(Object));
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

    mockLocation = { pathname: "/news/news-2", search: "?media=news-1-media-main" };
    scrollContainerRef.current.scrollTop = 0;
    rerender({ selectedNewsId: "news-2" });

    act(() => {
      result.current.handleMediaViewerRouteClose();
    });

    expect(scrollContainerRef.current.scrollTop).toBe(0);
    expect(mockNavigate).toHaveBeenLastCalledWith("/home?tab=latest", {
      replace: true,
      state: { nonMediaReturnTo: "/home?tab=latest" },
    });
  });

  it("preserva scope en fallback de cierre cuando no hay returnTo en la ruta actual", () => {
    mockLocation = { pathname: "/@radardeportivo/news/news-1", search: "" };

    const { result } = renderHook(() =>
      useFeedRouteBridge({
        selectedNewsId: "news-1",
        selectedEntityType: "news",
      })
    );

    act(() => {
      result.current.handleMediaViewerRouteClose();
    });

    expect(mockNavigate).toHaveBeenLastCalledWith("/@radardeportivo/news/news-1", {
      replace: true,
      state: { nonMediaReturnTo: "/@radardeportivo/news/news-1" },
    });
  });

  it("normaliza scope de foro con '+' al cerrar media", () => {
    mockLocation = { pathname: "/alertas+urbanas+en+tiempo+real/news/news-1", search: "" };

    const { result } = renderHook(() =>
      useFeedRouteBridge({
        selectedNewsId: "news-1",
        selectedEntityType: "news",
      })
    );

    act(() => {
      result.current.handleMediaViewerRouteClose();
    });

    expect(mockNavigate).toHaveBeenLastCalledWith("/alertas-urbanas-en-tiempo-real/news/news-1", {
      replace: true,
      state: { nonMediaReturnTo: "/alertas-urbanas-en-tiempo-real/news/news-1" },
    });
  });
});
