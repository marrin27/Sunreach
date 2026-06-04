import { useEffect } from "react";
import { act, render, renderHook } from "@testing-library/react";

import { FeedInteractionProvider, useFeedInteraction } from "@/components/feeds/behavior/context/FeedInteractionContext";
import useHomeInteractions from "../useHomeInteractions";

const mockNavigate = jest.fn();
let mockLocation = { pathname: "/home", search: "" };

jest.mock("@/application/navigation/clientNavigation", () => ({
  useClientNavigate: () => mockNavigate,
  useClientLocation: () => ({ ...mockLocation, state: null }),
}));

function InteractionBridge({ onReady }) {
  const interaction = useFeedInteraction();

  useEffect(() => {
    onReady(interaction);
  }, [interaction, onReady]);

  return null;
}

function HomeInteractionsHarness() {
  useHomeInteractions({
    initialSelectedNewsId: null,
    news: [{ id: "news-1" }],
    rememberHomeState: jest.fn(),
    latestScrollTopRef: { current: 0 },
    scrollContainerRef: { current: null },
    updateNewsInCollection: jest.fn(),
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

  it("integracion: apertura externa cae en openFeedDetail routed sin registro local", () => {
    const openFeedDetail = jest.fn(() => ({ opened: true }));
    let interactionApi = null;

    render(
      <FeedInteractionProvider openFeedDetail={openFeedDetail}>
        <InteractionBridge
          onReady={(api) => {
            interactionApi = api;
          }}
        />
        <HomeInteractionsHarness />
      </FeedInteractionProvider>
    );

    act(() => {
      interactionApi.openNewsDetail({ id: "news-1" }, { mediaId: "news-1-media-main" });
    });

    expect(openFeedDetail).toHaveBeenCalledWith({
      entityType: "news",
      entity: { id: "news-1" },
      options: { mediaId: "news-1-media-main" },
    });
  });

  it("no pisa el detail abierto cuando cambia initialSelectedNewsId sin cambiar entidad de ruta", () => {
    mockLocation = { pathname: "/u/radardeportivo/news/news-1", search: "" };

    const { result, rerender } = renderHook(
      ({ initialSelectedNewsId }) =>
        useHomeInteractions({
          initialSelectedNewsId,
          news: [{ id: "news-1" }],
          rememberHomeState: jest.fn(),
          latestScrollTopRef: { current: 0 },
          scrollContainerRef: { current: null },
          updateNewsInCollection: jest.fn(),
        }),
      {
        initialProps: {
          initialSelectedNewsId: "news-1",
        },
      }
    );

    expect(result.current.selectedNews?.id).toBe("news-1");

    rerender({ initialSelectedNewsId: null });

    expect(result.current.selectedNews?.id).toBe("news-1");
  });

  it("restaura el scroll al cerrar detail solo cuando vuelve al origen capturado", () => {
    const scrollContainerRef = { current: { scrollTop: 0 } };
    const latestScrollTopRef = { current: 320 };

    const { result, rerender } = renderHook(
      ({ initialSelectedNewsId }) =>
        useHomeInteractions({
          initialSelectedNewsId,
          news: [{ id: "news-1" }],
          rememberHomeState: jest.fn(),
          latestScrollTopRef,
          scrollContainerRef,
          updateNewsInCollection: jest.fn(),
        }),
      {
        initialProps: {
          initialSelectedNewsId: null,
        },
      }
    );

    mockLocation = { pathname: "/u/radardeportivo/news/news-1", search: "" };
    rerender({ initialSelectedNewsId: "news-1" });

    act(() => {
      result.current.handleCloseNewsDetail();
    });

    expect(mockNavigate).not.toHaveBeenCalled();
    expect(scrollContainerRef.current.scrollTop).toBe(320);
  });

  it("no usa navegacion directa a rutas feed en el logic local", () => {
    const fs = require("fs");
    const path = require("path");
    const source = fs.readFileSync(path.resolve(__dirname, "../useHomeInteractions.js"), "utf8");

    expect(source).not.toMatch(/navigate\(buildNewsPath\(/);
  });

  it("usa contrato de feed sin registros externos de interaccion", () => {
    const fs = require("fs");
    const path = require("path");
    const source = fs.readFileSync(path.resolve(__dirname, "../useHomeInteractions.js"), "utf8");

    expect(source).toContain("createHomeFeedBehaviorContract");
  });
});
