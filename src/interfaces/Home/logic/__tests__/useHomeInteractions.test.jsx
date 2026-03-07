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
});
