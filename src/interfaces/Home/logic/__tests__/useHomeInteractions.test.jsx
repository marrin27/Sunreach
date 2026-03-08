import { useEffect } from "react";
import { render, renderHook, act } from "@testing-library/react";

import { PostInteractionProvider, usePostInteraction } from "../../../../shared/contexts/PostInteractionContext";
import useHomeInteractions from "../useHomeInteractions";

const mockNavigate = jest.fn();
let mockLocation = { pathname: "/home", search: "" };

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate,
  useLocation: () => mockLocation,
}));

function InteractionBridge({ onReady }) {
  const interaction = usePostInteraction();

  useEffect(() => {
    onReady(interaction);
  }, [interaction, onReady]);

  return null;
}

function HomeInteractionsHarness() {
  useHomeInteractions({
    initialSelectedPostId: null,
    posts: [{ id: "post-1" }],
    rememberHomeState: jest.fn(),
    latestScrollTopRef: { current: 0 },
    scrollContainerRef: { current: null },
    updatePostInCollection: jest.fn(),
  });

  return null;
}

describe("useHomeInteractions", () => {
  beforeEach(() => {
    mockNavigate.mockClear();
    mockLocation = { pathname: "/home", search: "" };
    jest.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
      callback();
      return 0;
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("integración: Home no registra openPostDetail alternativo y respeta el handler global", () => {
    const globalOpenPostDetail = jest.fn();
    let interactionApi = null;

    render(
      <PostInteractionProvider openPostDetail={globalOpenPostDetail}>
        <InteractionBridge
          onReady={(api) => {
            interactionApi = api;
          }}
        />
        <HomeInteractionsHarness />
      </PostInteractionProvider>
    );

    act(() => {
      interactionApi.openPostDetail({ id: "post-1" }, { mediaId: "post-1-media-main" });
    });

    expect(globalOpenPostDetail).toHaveBeenCalledTimes(1);
    expect(globalOpenPostDetail).toHaveBeenCalledWith(
      { id: "post-1" },
      { mediaId: "post-1-media-main" }
    );
  });

  it("no pisa el detail abierto cuando cambia initialSelectedPostId sin cambiar entidad de ruta", () => {
    mockLocation = { pathname: "/post/post-1", search: "" };

    const { result, rerender } = renderHook(
      ({ initialSelectedPostId }) =>
        useHomeInteractions({
          initialSelectedPostId,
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

  it("restaura el scroll al cerrar detail solo cuando vuelve al origen capturado", () => {
    const scrollContainerRef = { current: { scrollTop: 0 } };
    const latestScrollTopRef = { current: 320 };

    const { result, rerender } = renderHook(
      ({ initialSelectedPostId }) =>
        useHomeInteractions({
          initialSelectedPostId,
          posts: [{ id: "post-1" }],
          rememberHomeState: jest.fn(),
          latestScrollTopRef,
          scrollContainerRef,
          updatePostInCollection: jest.fn(),
        }),
      {
        initialProps: {
          initialSelectedPostId: null,
        },
      }
    );

    mockLocation = { pathname: "/post/post-1", search: "" };
    rerender({ initialSelectedPostId: "post-1" });

    act(() => {
      result.current.handleClosePostDetail();
    });

    expect(mockNavigate).not.toHaveBeenCalled();
    expect(scrollContainerRef.current.scrollTop).toBe(320);
  });

  it("no usa navegación directa a rutas feed en el logic local", () => {
    const fs = require("fs");
    const path = require("path");
    const source = fs.readFileSync(path.resolve(__dirname, "../useHomeInteractions.js"), "utf8");

    expect(source).not.toMatch(/navigate\(buildPostPath\(/);
  });

});
