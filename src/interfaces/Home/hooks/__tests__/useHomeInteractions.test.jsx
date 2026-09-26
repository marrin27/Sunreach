import { useEffect } from "react";
import { act, render, renderHook } from "@testing-library/react";

import { FeedInteractionProvider, useFeedInteraction } from "@/components/posts/behavior/context/PostInteractionContext";
import useHomeInteractions from "../useHomeInteractions";

const mockNavigate = jest.fn();
let mockLocation = { pathname: "/home", search: "" };

jest.mock("@/application/routing/clientNavigation", () => ({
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

  it("integration: external opening falls into routed openPostDetail without local registration", () => {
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

  it("does not override the open detail when initialSelectedNewsId changes without changing route entity", () => {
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

  it("restores scroll when closing detail only when returning to the captured origin", () => {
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

  it("does not use direct navigation to post routes in local logic", () => {
    const fs = require("fs");
    const path = require("path");
    const source = fs.readFileSync(path.resolve(__dirname, "../useHomeInteractions.js"), "utf8");

    expect(source).not.toMatch(/navigate\(buildNewsPath\(/);
  });

  it("uses post contract without external interaction registrations", () => {
    const fs = require("fs");
    const path = require("path");
    const source = fs.readFileSync(path.resolve(__dirname, "../useHomeInteractions.js"), "utf8");

    expect(source).toContain("createHomePostBehaviorContract");
  });
});
