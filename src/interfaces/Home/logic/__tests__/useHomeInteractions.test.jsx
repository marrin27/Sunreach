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

  it("sincroniza ruta con mediaId cuando openPostDetail llega desde contexto", () => {
    const rememberHomeState = jest.fn();

    renderHook(() =>
      useHomeInteractions({
        initialSelectedPostId: null,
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

  it("mantiene seleccionado el post cuando el id del feed es numérico y la ruta llega como string", () => {
    mockLocation = { pathname: "/post/1", search: "" };

    const { result } = renderHook(() =>
      useHomeInteractions({
        initialSelectedPostId: "1",
        shouldRenderFullLayout: true,
        posts: [{ id: 1, routeId: "1", text: "post numérico" }],
        rememberHomeState: jest.fn(),
        latestScrollTopRef: { current: 0 },
        scrollContainerRef: { current: null },
        updatePostInCollection: jest.fn(),
      })
    );

    expect(result.current.selectedPost?.routeId).toBe("1");
  });
});
