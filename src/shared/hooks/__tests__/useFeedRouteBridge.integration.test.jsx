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
    { view: "ForosDetail", pathname: "/foros/post/foro-1", search: "" },
    { view: "Historial", pathname: "/historial/tabs/posts", search: "" },
    { view: "Listas", pathname: "/listas", search: "" },
    { view: "Explore/SearchResults", pathname: "/explorar", search: "?q=ia" },
    { view: "TrendDetail", pathname: "/explorar/trend/trend-1", search: "" },
    { view: "Notificaciones", pathname: "/notificaciones/tabs/todos", search: "" },
    { view: "ProfileTimeline", pathname: "/@tu_redaccion/tabs/posts", search: "" },
  ];

  it.each(cases)("$view: cierre de media viewer restaura ruta y scroll previos", ({ view, pathname, search }) => {
    mockLocation = { pathname, search };
    const scrollContainerRef = { current: { scrollTop: 412 } };
    const latestScrollTopRef = { current: 412 };

    const closeFeedMedia = jest.fn();
    const { result } = renderHook(() =>
      useFeedRouteBridge({
        selectedPostId: "post-1",
        scrollContainerRef,
        latestScrollTopRef,
        closeFeedMedia,
        selectedEntityType: "news",
      })
    );

    act(() => {
      result.current.handleMediaViewerRouteChange("post-1-media-main");
    });

    expect(mockNavigate).toHaveBeenLastCalledWith(
      "/news/post-1/photo/post-1-media-main",
      expect.any(Object)
    );

    act(() => {
      result.current.handleMediaViewerRouteClose();
    });

    expect(closeFeedMedia).toHaveBeenCalledWith(
      expect.objectContaining({ fallbackPath: `${pathname}${search}` })
    );
    expect(scrollContainerRef.current.scrollTop).toBe(412);
    expect(mockNavigate).toHaveBeenCalledWith("/news/post-1/photo/post-1-media-main", expect.any(Object));
  });

  it("no restaura scroll cuando la ruta de retorno no coincide con el origen capturado", () => {
    mockLocation = { pathname: "/home", search: "?tab=latest" };
    const scrollContainerRef = { current: { scrollTop: 200 } };

    const { result, rerender } = renderHook(
      ({ selectedPostId }) =>
        useFeedRouteBridge({
          selectedPostId,
          selectedEntityType: "news",
          scrollContainerRef,
          latestScrollTopRef: { current: 200 },
        }),
      {
        initialProps: {
          selectedPostId: "post-1",
        },
      }
    );

    act(() => {
      result.current.handleMediaViewerRouteChange("post-1-media-main");
    });

    mockLocation = { pathname: "/news/post-2", search: "?media=post-1-media-main" };
    scrollContainerRef.current.scrollTop = 0;
    rerender({ selectedPostId: "post-2" });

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
