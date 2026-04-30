import { useEffect } from "react";
import { act, render } from "@testing-library/react";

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

function MockUnsupportedHandlersView({ onNewsDetail, onMedia, onProfile }) {
  const { registerInteractionHandlers } = useFeedInteraction();

  useEffect(() => {
    return registerInteractionHandlers({
      openNewsDetail: onNewsDetail,
      openFeedMedia: onMedia,
      openProfile: onProfile,
    });
  }, [onMedia, onNewsDetail, onProfile, registerInteractionHandlers]);

  return <div data-testid="view-unsupported">unsupported</div>;
}

function InteractionBridge({ onReady }) {
  const interaction = useFeedInteraction();

  useEffect(() => {
    onReady(interaction);
  }, [interaction, onReady]);

  return null;
}

describe("NewsInteractionContext registerInteractionHandlers", () => {
  beforeEach(() => {
    jest.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("mantiene activo solo el ultimo handler registrado durante navegacion", () => {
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

  it("regresion: mount A -> mount B -> unmount B -> click no deja handler residual de B", () => {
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

  it("no ejecuta navegacion global cuando existe handler local activo", () => {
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

  it("ignora handlers no soportados para que media/profile no dependan del registry", () => {
    const openFeedMedia = jest.fn();
    const registeredDetail = jest.fn();
    const registeredMedia = jest.fn();
    const registeredProfile = jest.fn();
    let interactionApi = null;

    render(
      <FeedInteractionProvider openFeedMedia={openFeedMedia}>
        <InteractionBridge onReady={(api) => {
          interactionApi = api;
        }} />
        <MockUnsupportedHandlersView
          onNewsDetail={registeredDetail}
          onMedia={registeredMedia}
          onProfile={registeredProfile}
        />
      </FeedInteractionProvider>
    );

    act(() => {
      interactionApi.openFeedMedia({ entityType: "news", entity: { id: "news-media" } });
    });

    expect(openFeedMedia).toHaveBeenCalledWith({
      entityType: "news",
      entity: { id: "news-media" },
    });
    expect(registeredMedia).not.toHaveBeenCalled();
    expect(registeredProfile).not.toHaveBeenCalled();
    expect(console.warn).toHaveBeenCalledWith(expect.stringContaining("ignored unsupported semantic handlers"));
  });

  it("marca handlers de detalle registrados como puente legacy", () => {
    render(
      <FeedInteractionProvider>
        <MockView label="A" onNewsDetail={jest.fn()} />
      </FeedInteractionProvider>
    );

    expect(console.warn).toHaveBeenCalledWith(expect.stringContaining("legacy detail bridge"));
    expect(console.warn).toHaveBeenCalledWith(expect.stringContaining("registered legacy detail handlers"));
  });
});
