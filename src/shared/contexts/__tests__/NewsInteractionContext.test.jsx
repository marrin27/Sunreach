import { useEffect } from "react";
import { render, act } from "@testing-library/react";

import { FeedInteractionProvider, useFeedInteraction } from "../FeedInteractionContext";

function MockView({ label, onNewsDetail }) {
  const { registerInteractionHandlers } = useFeedInteraction();

  useEffect(() => {
    return registerInteractionHandlers({
      openNewsDetail: onNewsDetail,
    });
  }, [onNewsDetail, registerInteractionHandlers]);

  return <div data-testid={`view-${label}`}>{label}</div>;
}

function InteractionBridge({ onReady }) {
  const interaction = useFeedInteraction();

  useEffect(() => {
    onReady(interaction);
  }, [interaction, onReady]);

  return null;
}

describe("NewsInteractionContext registerInteractionHandlers", () => {
  it("mantiene activo solo el último handler registrado durante navegación", () => {
    const handlerA = jest.fn();
    const handlerB = jest.fn();
    let interactionApi = null;

    const { rerender } = render(
      <FeedInteractionProvider>
        <InteractionBridge onReady={(api) => {
          interactionApi = api;
        }} />
        <MockView label="A" onNewsDetail={handlerA} />
      </FeedInteractionProvider>
    );

    rerender(
      <FeedInteractionProvider>
        <InteractionBridge onReady={(api) => {
          interactionApi = api;
        }} />
        <MockView label="A" onNewsDetail={handlerA} />
        <MockView label="B" onNewsDetail={handlerB} />
      </FeedInteractionProvider>
    );

    act(() => {
      interactionApi.openNewsDetail({ id: "news-navigation" });
    });

    expect(handlerB).toHaveBeenCalledTimes(1);
    expect(handlerA).not.toHaveBeenCalled();
  });

  it("regresión: mount A -> mount B -> unmount B -> click no deja handler residual de B", () => {
    const handlerA = jest.fn();
    const handlerB = jest.fn();
    let interactionApi = null;

    const { rerender } = render(
      <FeedInteractionProvider>
        <InteractionBridge onReady={(api) => {
          interactionApi = api;
        }} />
        <MockView label="A" onNewsDetail={handlerA} />
      </FeedInteractionProvider>
    );

    rerender(
      <FeedInteractionProvider>
        <InteractionBridge onReady={(api) => {
          interactionApi = api;
        }} />
        <MockView label="A" onNewsDetail={handlerA} />
        <MockView label="B" onNewsDetail={handlerB} />
      </FeedInteractionProvider>
    );

    rerender(
      <FeedInteractionProvider>
        <InteractionBridge onReady={(api) => {
          interactionApi = api;
        }} />
        <MockView label="A" onNewsDetail={handlerA} />
      </FeedInteractionProvider>
    );

    act(() => {
      interactionApi.openNewsDetail({ id: "news-regression" });
    });

    expect(handlerA).toHaveBeenCalledTimes(1);
    expect(handlerB).not.toHaveBeenCalled();
  });

  it("dispara el primer click tras navegar usando solo el handler de la vista activa", () => {
    const handlerA = jest.fn();
    const handlerB = jest.fn();
    let interactionApi = null;

    const { rerender } = render(
      <FeedInteractionProvider>
        <InteractionBridge onReady={(api) => {
          interactionApi = api;
        }} />
        <MockView label="A" onNewsDetail={handlerA} />
      </FeedInteractionProvider>
    );

    rerender(
      <FeedInteractionProvider>
        <InteractionBridge onReady={(api) => {
          interactionApi = api;
        }} />
        <MockView label="B" onNewsDetail={handlerB} />
      </FeedInteractionProvider>
    );

    act(() => {
      interactionApi.openNewsDetail({ id: "news-initial-click" });
    });

    expect(handlerB).toHaveBeenCalledTimes(1);
    expect(handlerA).not.toHaveBeenCalled();
  });

  it("no ejecuta navegación global cuando existe handler local activo", () => {
    const openFeedDetail = jest.fn();
    const localHandler = jest.fn();
    let interactionApi = null;

    render(
      <FeedInteractionProvider openFeedDetail={openFeedDetail}>
        <InteractionBridge onReady={(api) => {
          interactionApi = api;
        }} />
        <MockView label="A" onNewsDetail={localHandler} />
      </FeedInteractionProvider>
    );

    act(() => {
      interactionApi.openNewsDetail({ id: "news-local-priority" });
    });

    expect(localHandler).toHaveBeenCalledTimes(1);
    expect(openFeedDetail).not.toHaveBeenCalled();
  });
});
