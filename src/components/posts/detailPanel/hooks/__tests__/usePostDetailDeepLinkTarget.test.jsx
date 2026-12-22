import { act, renderHook } from "@testing-library/react";
import { usePostDetailDeepLinkTarget } from "../usePostDetailDeepLinkTarget";

function buildConfig(overrides = {}) {
  return {
    targetCommentId: "c1",
    targetReplyId: "r9",
    newsId: "news-1",
    comments: [{ id: "c1", replies: [{ id: "r1" }], hasMoreReplies: false }],
    repliesPaginationByCommentId: {},
    selectedCommentId: "c1",
    loadCommentThread: jest.fn(() => Promise.resolve({ id: "c1" })),
    loadNextRepliesPage: jest.fn(() => Promise.resolve()),
    scrollRef: { current: document.createElement("div") },
    ...overrides,
  };
}

async function renderTarget(config) {
  const view = renderHook((props) => usePostDetailDeepLinkTarget(props), { initialProps: config });
  await act(async () => {});
  return view;
}

describe("usePostDetailDeepLinkTarget", () => {
  beforeEach(() => {
    jest.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
      callback(0);
      return 1;
    });
    jest.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("requests the thread once when the comment is outside the loaded pages", async () => {
    const config = buildConfig({ comments: [{ id: "other", replies: [] }] });

    const view = await renderTarget(config);
    view.rerender({ ...config });
    await act(async () => {});

    expect(config.loadCommentThread).toHaveBeenCalledTimes(1);
    expect(config.loadCommentThread).toHaveBeenCalledWith({ commentId: "c1", replyId: "r9" });
  });

  it("requests the thread when the comment is loaded but the reply is not", async () => {
    const config = buildConfig();

    await renderTarget(config);

    expect(config.loadCommentThread).toHaveBeenCalledTimes(1);
  });

  it("does not request anything when the target is already loaded", async () => {
    const config = buildConfig({
      comments: [{ id: "c1", replies: [{ id: "r9" }], hasMoreReplies: false }],
    });

    await renderTarget(config);

    expect(config.loadCommentThread).not.toHaveBeenCalled();
    expect(config.loadNextRepliesPage).not.toHaveBeenCalled();
  });

  it("requests a comment-only target when the comment is missing", async () => {
    const config = buildConfig({ targetReplyId: null, comments: [] });

    await renderTarget(config);

    expect(config.loadCommentThread).toHaveBeenCalledWith({ commentId: "c1", replyId: null });
  });

  it("waits for the post before requesting the thread", async () => {
    const config = buildConfig({ newsId: null, comments: [] });

    await renderTarget(config);

    expect(config.loadCommentThread).not.toHaveBeenCalled();
  });

  it("allows a retry when the thread could not be requested yet", async () => {
    const loadCommentThread = jest.fn().mockResolvedValueOnce(null).mockResolvedValue({ id: "c1" });
    const config = buildConfig({ comments: [], loadCommentThread });

    const view = await renderTarget(config);
    const retryLoader = jest.fn(() => Promise.resolve({ id: "c1" }));
    view.rerender({ ...config, loadCommentThread: retryLoader });
    await act(async () => {});

    expect(loadCommentThread).toHaveBeenCalledTimes(1);
    expect(retryLoader).toHaveBeenCalledTimes(1);
  });

  it("does not retry after the thread request fails", async () => {
    jest.spyOn(console, "warn").mockImplementation(() => {});
    const loadCommentThread = jest.fn(() => Promise.reject(new Error("failed")));
    const config = buildConfig({ comments: [], loadCommentThread });

    const view = await renderTarget(config);
    view.rerender({ ...config });
    await act(async () => {});

    expect(loadCommentThread).toHaveBeenCalledTimes(1);
  });

  it("paginates replies only after the thread was requested and the reply is still missing", async () => {
    const config = buildConfig({
      comments: [{ id: "c1", replies: [{ id: "r1" }], hasMoreReplies: true }],
      repliesPaginationByCommentId: { c1: { hasMore: true, isLoading: false, error: null } },
    });

    await renderTarget(config);

    expect(config.loadCommentThread).toHaveBeenCalledTimes(1);
    expect(config.loadNextRepliesPage).toHaveBeenCalledTimes(1);
  });

  it("does not paginate replies while loading or after an error", async () => {
    const loading = buildConfig({
      repliesPaginationByCommentId: { c1: { hasMore: true, isLoading: true, error: null } },
    });
    const failed = buildConfig({
      repliesPaginationByCommentId: { c1: { hasMore: true, isLoading: false, error: new Error("x") } },
    });

    await renderTarget(loading);
    await renderTarget(failed);

    expect(loading.loadNextRepliesPage).not.toHaveBeenCalled();
    expect(failed.loadNextRepliesPage).not.toHaveBeenCalled();
  });

  it("scrolls to the reply once it is rendered", async () => {
    const root = document.createElement("div");
    const target = document.createElement("li");
    target.setAttribute("data-reply-id", "r9");
    target.scrollIntoView = jest.fn();
    root.appendChild(target);
    const config = buildConfig({
      comments: [{ id: "c1", replies: [{ id: "r1" }, { id: "r9" }], hasMoreReplies: true }],
      repliesPaginationByCommentId: { c1: { hasMore: true, isLoading: false, error: null } },
      scrollRef: { current: root },
    });

    await renderTarget(config);

    expect(target.scrollIntoView).toHaveBeenCalledTimes(1);
    expect(config.loadCommentThread).not.toHaveBeenCalled();
    expect(config.loadNextRepliesPage).not.toHaveBeenCalled();
  });
});
