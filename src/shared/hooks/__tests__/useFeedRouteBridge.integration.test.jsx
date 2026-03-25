import { act, renderHook } from "@testing-library/react";

import useFeedRouteBridge from "../useFeedRouteBridge";

const mockNavigate = jest.fn();
let mockLocation = { pathname: "/home", search: "" };

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate,
  useLocation: () => mockLocation,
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
    { view: "Foros", pathname: "/foros", search: "" },
    { view: "ForosDetail", pathname: "/foros/news/foro-1", search: "" },
    { view: "Historial", pathname: "/historial/tabs/news", search: "" },
    { view: "Listas", pathname: "/listas", search: "" },
    { view: "Explore/SearchResults", pathname: "/explorar", search: "?q=ia" },
    { view: "TrendDetail", pathname: "/explorar/trend/trend-1", search: "" },
    { view: "Notificaciones", pathname: "/notificaciones/tabs/todos", search: "" },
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
});
