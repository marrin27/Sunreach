import { act, render } from "@testing-library/react";
import { useEffect } from "react";

import { PostInteractionProvider, usePostInteraction } from "../PostInteractionContext";

function InteractionBridge({ onReady }) {
  const interaction = usePostInteraction();

  useEffect(() => {
    onReady(interaction);
  }, [interaction, onReady]);

  return null;
}

describe("PostInteractionContext", () => {
  it("opens post detail through openPostDetail", () => {
    const openPostDetail = jest.fn();
    let interactionApi = null;

    render(
      <PostInteractionProvider openPostDetail={openPostDetail}>
        <InteractionBridge onReady={(api) => {
          interactionApi = api;
        }} />
      </PostInteractionProvider>
    );

    act(() => {
      interactionApi.openPostDetail({ entityType: "news", entity: { id: "news-context" }, options: { mediaId: "media-1" } });
    });

    expect(openPostDetail).toHaveBeenCalledWith({
      entityType: "news",
      entity: { id: "news-context" },
      options: { mediaId: "media-1" },
    });
  });

  it("opens post media through openPostMedia and uses openPostDetail as fallback", () => {
    const openPostMedia = jest.fn();
    const openPostDetail = jest.fn();
    let interactionApi = null;

    const { rerender } = render(
      <PostInteractionProvider openPostMedia={openPostMedia} openPostDetail={openPostDetail}>
        <InteractionBridge onReady={(api) => {
          interactionApi = api;
        }} />
      </PostInteractionProvider>
    );

    act(() => {
      interactionApi.openPostMedia({ entityType: "news", entity: { id: "news-media" } });
    });

    expect(openPostMedia).toHaveBeenCalledWith({
      entityType: "news",
      entity: { id: "news-media" },
    });
    expect(openPostDetail).not.toHaveBeenCalled();

    rerender(
      <PostInteractionProvider openPostDetail={openPostDetail}>
        <InteractionBridge onReady={(api) => {
          interactionApi = api;
        }} />
      </PostInteractionProvider>
    );

    act(() => {
      interactionApi.openPostMedia({ entityType: "news", entity: { id: "news-media-fallback" } });
    });

    expect(openPostDetail).toHaveBeenCalledWith({
      entityType: "news",
      entity: { id: "news-media-fallback" },
      options: {},
    });
  });

  it("closes post selection through closePostSelection", () => {
    const closePostSelection = jest.fn(() => "/home");
    let interactionApi = null;

    render(
      <PostInteractionProvider closePostSelection={closePostSelection}>
        <InteractionBridge onReady={(api) => {
          interactionApi = api;
        }} />
      </PostInteractionProvider>
    );

    act(() => {
      const result = interactionApi.closePostSelection({ fallbackPath: "/home" });
    });

    expect(closePostSelection).toHaveBeenCalledWith({ fallbackPath: "/home" });
  });
});