import { renderHook, act } from "@testing-library/react";

import useHomeInteractions from "../useHomeInteractions";

const mockNavigate = jest.fn();
let mockLocation = { pathname: "/home", search: "" };

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate,
  useLocation: () => mockLocation,
}));

const mockRegisterInteractionHandlers = jest.fn(() => () => {});

jest.mock("../../../../shared/contexts/PostInteractionContext", () => ({
  usePostInteraction: () => ({
    registerInteractionHandlers: mockRegisterInteractionHandlers,
  }),
}));

describe("useHomeInteractions media route sync", () => {
  beforeEach(() => {
    mockNavigate.mockClear();
    mockRegisterInteractionHandlers.mockClear();
    mockLocation = { pathname: "/home", search: "" };
  });

  it("navega a subestado media al abrir desde miniatura", () => {
    const { result } = renderHook(() =>
      useHomeInteractions({
        initialSelectedPostId: "post-1",
        initialSelectedMediaId: null,
        shouldRenderFullLayout: true,
        posts: [{ id: "post-1" }],
        rememberHomeState: jest.fn(),
        latestScrollTopRef: { current: 0 },
        scrollContainerRef: { current: null },
        updatePostInCollection: jest.fn(),
      })
    );

    act(() => {
      result.current.handleMediaViewerRouteChange("post-1-media-main");
    });

    expect(mockNavigate).toHaveBeenCalledWith("/post/post-1?media=post-1-media-main");
  });

  it("cierra viewer y vuelve al recurso base", () => {
    const { result } = renderHook(() =>
      useHomeInteractions({
        initialSelectedPostId: "post-1",
        initialSelectedMediaId: "post-1-media-main",
        shouldRenderFullLayout: true,
        posts: [{ id: "post-1" }],
        rememberHomeState: jest.fn(),
        latestScrollTopRef: { current: 0 },
        scrollContainerRef: { current: null },
        updatePostInCollection: jest.fn(),
      })
    );

    act(() => {
      result.current.handleMediaViewerRouteClose();
    });

    expect(mockNavigate).toHaveBeenCalledWith("/post/post-1", { replace: true });
  });

  it("sincroniza ruta con mediaId cuando openPostDetail llega desde contexto", () => {
    const rememberHomeState = jest.fn();

    renderHook(() =>
      useHomeInteractions({
        initialSelectedPostId: null,
        initialSelectedMediaId: null,
        shouldRenderFullLayout: true,
        posts: [{ id: "post-1" }],
        rememberHomeState,
        latestScrollTopRef: { current: 0 },
        scrollContainerRef: { current: null },
        updatePostInCollection: jest.fn(),
      })
    );

    const registeredHandlers = mockRegisterInteractionHandlers.mock.calls[0][0];

    act(() => {
      registeredHandlers.openPostDetail({ id: "post-1" }, { mediaId: "post-1-media-main" });
    });

    expect(mockNavigate).toHaveBeenCalledWith("/post/post-1?media=post-1-media-main");
    expect(rememberHomeState).toHaveBeenCalled();
  });

  it("no pisa el detail abierto cuando cambia initialSelectedPostId sin cambiar entidad de ruta", () => {
    mockLocation = { pathname: "/post/post-1", search: "" };

    const { result, rerender } = renderHook(
      ({ initialSelectedPostId }) =>
        useHomeInteractions({
          initialSelectedPostId,
          initialSelectedMediaId: null,
          shouldRenderFullLayout: true,
          posts: [{ id: "post-1" }],
          rememberHomeState: jest.fn(),
          latestScrollTopRef: { current: 0 },
          scrollContainerRef: { current: null },
          updatePostInCollection: jest.fn(),
        }),
      {
        initialProps: {
          initialSelectedPostId: "post-1",
        },
      }
    );

    expect(result.current.selectedPost?.id).toBe("post-1");

    rerender({ initialSelectedPostId: null });

    expect(result.current.selectedPost?.id).toBe("post-1");
  });


  it("al cerrar media viewer vuelve a la ruta previa (home) y no al detail", () => {
    const scrollContainerRef = { current: { scrollTop: 0 } };
    const latestScrollTopRef = { current: 320 };

    const { result } = renderHook(() =>
      useHomeInteractions({
        initialSelectedPostId: "post-1",
        initialSelectedMediaId: null,
        shouldRenderFullLayout: true,
        posts: [{ id: "post-1" }],
        rememberHomeState: jest.fn(),
        latestScrollTopRef,
        scrollContainerRef,
        updatePostInCollection: jest.fn(),
      })
    );

    act(() => {
      result.current.handleMediaViewerRouteChange("post-1-media-main");
    });

    act(() => {
      result.current.handleMediaViewerRouteClose();
    });

    expect(mockNavigate).toHaveBeenLastCalledWith("/home", { replace: true });
  });

});
