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
    { view: "Historial", pathname: "/historial/tab/posts", search: "" },
    { view: "Listas", pathname: "/listas", search: "" },
    { view: "Explore/SearchResults", pathname: "/explorar", search: "?q=ia" },
    { view: "TrendDetail", pathname: "/explorar/trend/trend-1", search: "" },
    { view: "Notificaciones", pathname: "/notificaciones/tab/todos", search: "" },
    { view: "ProfileTimeline", pathname: "/@tu_redaccion/tab/posts", search: "" },
  ];

  it.each(cases)("$view: cierre de media viewer restaura ruta y scroll previos", ({ view, pathname, search }) => {
    mockLocation = { pathname, search };
    const scrollContainerRef = { current: { scrollTop: 412 } };
    const latestScrollTopRef = { current: 412 };

    const { result } = renderHook(() =>
      useFeedRouteBridge({
        selectedPostId: "post-1",
        scrollContainerRef,
        latestScrollTopRef,
      })
    );

    act(() => {
      result.current.handleMediaViewerRouteChange("post-1-media-main");
    });

    expect(mockNavigate).toHaveBeenLastCalledWith("/post/post-1?media=post-1-media-main");

    act(() => {
      result.current.handleMediaViewerRouteClose();
    });

    expect(mockNavigate).toHaveBeenLastCalledWith(`${pathname}${search}`, { replace: true });
    expect(scrollContainerRef.current.scrollTop).toBe(412);
  });
});
