import { act, render } from "@testing-library/react";
import { useEffect } from "react";

import { FeedInteractionProvider, useFeedInteraction } from "../FeedInteractionContext";

function InteractionBridge({ onReady }) {
  const interaction = useFeedInteraction();

  useEffect(() => {
    onReady(interaction);
  }, [interaction, onReady]);

  return null;
}

describe("FeedInteractionContext", () => {
  it("abre detalle de news mediante openFeedDetail cuando no hay handler especifico", () => {
    const openFeedDetail = jest.fn();
    let interactionApi = null;

    render(
      <FeedInteractionProvider openFeedDetail={openFeedDetail}>
        <InteractionBridge onReady={(api) => {
          interactionApi = api;
        }} />
      </FeedInteractionProvider>
    );

    act(() => {
      interactionApi.openNewsDetail({ id: "news-context" }, { mediaId: "media-1" });
    });

    expect(openFeedDetail).toHaveBeenCalledWith({
      entityType: "news",
      entity: { id: "news-context" },
      options: { mediaId: "media-1" },
    });
  });

  it("abre detalle de opinion mediante openFeedDetail cuando no hay handler especifico", () => {
    const openFeedDetail = jest.fn();
    let interactionApi = null;

    render(
      <FeedInteractionProvider openFeedDetail={openFeedDetail}>
        <InteractionBridge onReady={(api) => {
          interactionApi = api;
        }} />
      </FeedInteractionProvider>
    );

    act(() => {
      interactionApi.openOpinionDetail({ id: "opinion-context" }, { conversationMode: "contribution" });
    });

    expect(openFeedDetail).toHaveBeenCalledWith({
      entityType: "opinion",
      entity: { id: "opinion-context" },
      options: { conversationMode: "contribution" },
    });
  });

  it("mantiene handlers especificos si el provider los recibe explicitamente", () => {
    const openFeedDetail = jest.fn();
    const openNewsDetail = jest.fn();
    let interactionApi = null;

    render(
      <FeedInteractionProvider openFeedDetail={openFeedDetail} openNewsDetail={openNewsDetail}>
        <InteractionBridge onReady={(api) => {
          interactionApi = api;
        }} />
      </FeedInteractionProvider>
    );

    act(() => {
      interactionApi.openNewsDetail({ id: "news-specific" }, { source: "test" });
    });

    expect(openNewsDetail).toHaveBeenCalledWith({ id: "news-specific" }, { source: "test" });
    expect(openFeedDetail).not.toHaveBeenCalled();
  });

  it("abre media mediante openFeedMedia y usa openFeedDetail como fallback", () => {
    const openFeedMedia = jest.fn();
    const openFeedDetail = jest.fn();
    let interactionApi = null;

    const { rerender } = render(
      <FeedInteractionProvider openFeedMedia={openFeedMedia} openFeedDetail={openFeedDetail}>
        <InteractionBridge onReady={(api) => {
          interactionApi = api;
        }} />
      </FeedInteractionProvider>
    );

    act(() => {
      interactionApi.openFeedMedia({ entityType: "news", entity: { id: "news-media" } });
    });

    expect(openFeedMedia).toHaveBeenCalledWith({
      entityType: "news",
      entity: { id: "news-media" },
    });
    expect(openFeedDetail).not.toHaveBeenCalled();

    rerender(
      <FeedInteractionProvider openFeedDetail={openFeedDetail}>
        <InteractionBridge onReady={(api) => {
          interactionApi = api;
        }} />
      </FeedInteractionProvider>
    );

    act(() => {
      interactionApi.openFeedMedia({ entityType: "news", entity: { id: "news-media-fallback" } });
    });

    expect(openFeedDetail).toHaveBeenCalledWith({
      entityType: "news",
      entity: { id: "news-media-fallback" },
    });
  });
});
