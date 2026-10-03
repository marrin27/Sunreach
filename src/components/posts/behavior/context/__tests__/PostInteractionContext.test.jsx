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
  it("opens news detail through openPostDetail when there is no specific handler", () => {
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
      interactionApi.openNewsDetail({ id: "news-context" }, { mediaId: "media-1" });
    });

    expect(openPostDetail).toHaveBeenCalledWith({
      entityType: "news",
      entity: { id: "news-context" },
      options: { mediaId: "media-1" },
    });
  });

  it("opens opinion detail through openPostDetail when there is no specific handler", () => {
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
      interactionApi.openOpinionDetail({ id: "opinion-context" }, { conversationMode: "contribution" });
    });

    expect(openPostDetail).toHaveBeenCalledWith({
      entityType: "opinion",
      entity: { id: "opinion-context" },
      options: { conversationMode: "contribution" },
    });
  });

  it("keeps specific handlers if the provider receives them explicitly", () => {
    const openPostDetail = jest.fn();
    const openNewsDetail = jest.fn();
    let interactionApi = null;

    render(
      <PostInteractionProvider openPostDetail={openPostDetail} openNewsDetail={openNewsDetail}>
        <InteractionBridge onReady={(api) => {
          interactionApi = api;
        }} />
      </PostInteractionProvider>
    );

    act(() => {
      interactionApi.openNewsDetail({ id: "news-specific" }, { source: "test" });
    });

    expect(openNewsDetail).toHaveBeenCalledWith({ id: "news-specific" }, { source: "test" });
    expect(openPostDetail).not.toHaveBeenCalled();
  });

  it("opens media through openPostMedia and uses openPostDetail as fallback", () => {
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
});
