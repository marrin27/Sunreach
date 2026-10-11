import { useEffect } from "react";
import { act, render } from "@testing-library/react";

import { PostInteractionProvider, usePostInteraction } from "@/components/posts/behavior/context/PostInteractionContext";
import useHomeInteractions from "../useHomeInteractions";

const mockNavigate = jest.fn();

jest.mock("@/application/routing/clientNavigation", () => ({
  useClientNavigate: () => mockNavigate,
  useClientLocation: () => ({ pathname: "/home", search: "", state: null }),
}));

function InteractionBridge({ onReady }) {
  const interaction = usePostInteraction();

  useEffect(() => {
    onReady(interaction);
  }, [interaction, onReady]);

  return null;
}

function HomeInteractionsHarness({ onResult }) {
  const result = useHomeInteractions({
    news: [{ id: "news-1" }],
    rememberHomeState: jest.fn(),
    latestScrollTopRef: { current: 0 },
    scrollContainerRef: { current: null },
    updateNewsInCollection: jest.fn(),
  });
  onResult(result);
  return null;
}

describe("useHomeInteractions", () => {
  beforeEach(() => {
    mockNavigate.mockClear();
    jest.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
      callback();
      return 0;
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("returns the routed-only behavior contract and utilities", () => {
    let hookResult = null;

    render(
      <PostInteractionProvider openPostDetail={jest.fn()}>
        <InteractionBridge
          onReady={() => {}}
        />
        <HomeInteractionsHarness onResult={(r) => { hookResult = r; }} />
      </PostInteractionProvider>
    );

    expect(hookResult).toBeTruthy();
    expect(hookResult.postItemType).toBe("news");
    expect(typeof hookResult.homePostBehaviorContract.onOpenDetail).toBe("function");
    expect(typeof hookResult.homePostBehaviorContract.onOpenMedia).toBe("function");
    expect(typeof hookResult.createNewsComment).toBe("function");
  });

  it("integration: contract onOpenDetail calls openPostDetailIfAvailable via provider", () => {
    const openPostDetail = jest.fn(() => ({ opened: true }));
    let hookResult = null;

    render(
      <PostInteractionProvider openPostDetail={openPostDetail}>
        <InteractionBridge onReady={() => {}} />
        <HomeInteractionsHarness onResult={(r) => { hookResult = r; }} />
      </PostInteractionProvider>
    );

    act(() => {
      hookResult.homePostBehaviorContract.onOpenDetail({ id: "news-1" }, { mediaId: "news-1-media-main" });
    });

    expect(openPostDetail).toHaveBeenCalledWith({
      entityType: "news",
      entity: { id: "news-1" },
      options: { mediaId: "news-1-media-main" },
    });
  });

  it("integration: contract onOpenMedia resolves media options and calls openPostDetail", () => {
    const openPostDetail = jest.fn(() => ({ opened: true }));
    let hookResult = null;

    render(
      <PostInteractionProvider openPostDetail={openPostDetail}>
        <InteractionBridge onReady={() => {}} />
        <HomeInteractionsHarness onResult={(r) => { hookResult = r; }} />
      </PostInteractionProvider>
    );

    act(() => {
      hookResult.homePostBehaviorContract.onOpenMedia(
        { id: "news-1" },
        { id: "media-1", type: "video" },
        {}
      );
    });

    expect(openPostDetail).toHaveBeenCalledWith({
      entityType: "news",
      entity: { id: "news-1" },
      options: {
        mediaId: "media-1",
        mediaType: "video",
      },
    });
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