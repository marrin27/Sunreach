import { renderHook, act } from "@testing-library/react";
import { usePostDetailComments } from "../usePostDetailComments";

const newsFixture = {
  id: "news-1",
  comments: [
    {
      id: "c1",
      displayName: "Ana",
      handle: "@ana",
      text: "comment 1",
      publishedAt: "2026-01-10T10:00:00.000Z",
      likes: 5,
      dislikes: 1,
      replies: [
        {
          id: "r1",
          displayName: "Luis",
          handle: "@luis",
          text: "Base reply",
          publishedAt: "2026-01-10T10:10:00.000Z",
          likes: 3,
          dislikes: 0,
        },
      ],
      attachments: { media: [], links: [] },
    },
    {
      id: "c2",
      displayName: "Beto",
      handle: "@beto",
      text: "comment 2",
      publishedAt: "2026-01-11T10:00:00.000Z",
      likes: 1,
      dislikes: 0,
      replies: [],
      attachments: { media: [], links: [] },
    },
  ],
};

function setupHook(overrides = {}) {
  return renderHook(() =>
    usePostDetailComments({
      currentNews: newsFixture,
      localReplies: {},
      resolvedAllowContribution: true,
      conversationMode: "comments",
      initialSelectedCommentId: null,
      onReplySelect: jest.fn(),
      renderReactionButtons: undefined,
      ...overrides,
    })
  );
}

describe("usePostDetailComments", () => {
  test("merges remote and local replies in preparedComments", () => {
    const localReply = {
      id: "r-local",
      displayName: "Nora",
      handle: "@nora",
      text: "Local reply",
      publishedAt: "2026-01-10T11:00:00.000Z",
      likes: 0,
      dislikes: 0,
    };

    const { result } = setupHook({
      localReplies: {
        c1: [localReply],
      },
      initialSelectedCommentId: "c1",
    });

    const comment = result.current.preparedComments.find((entry) => entry.id === "c1");
    expect(comment.replies).toHaveLength(2);
    expect(comment.replies.map((reply) => reply.id)).toEqual(["r1", "r-local"]);
    expect(result.current.selectedReplies.map((reply) => reply.id)).toEqual(["r1", "r-local"]);
  });

  test("changes order when top is activated", () => {
    const { result } = setupHook();

    expect(result.current.preparedComments.map((comment) => comment.id)).toEqual(["c2", "c1"]);

    act(() => {
      result.current.handleCommentOrderChange("top");
    });

    expect(result.current.preparedComments.map((comment) => comment.id)).toEqual(["c1", "c2"]);
  });

  test("toggle like/dislike for comment and reply without mutating previous state", () => {
    const { result } = setupHook();

    const initialCommentReactions = result.current.commentReactions;
    const initialReplyReactions = result.current.replyReactions;
    const initialCommentReactionEntry = initialCommentReactions.c1;
    const initialReplyReactionEntry = initialReplyReactions.c1.r1;

    act(() => {
      result.current.toggleCommentReaction("c1", "like");
      result.current.toggleReplyReaction("c1", "r1", "dislike");
    });

    expect(result.current.commentReactions).not.toBe(initialCommentReactions);
    expect(result.current.commentReactions.c1).not.toBe(initialCommentReactionEntry);
    expect(result.current.commentReactions.c1.liked).toBe(true);
    expect(result.current.commentReactions.c1.likes).toBe(6);

    expect(result.current.replyReactions).not.toBe(initialReplyReactions);
    expect(result.current.replyReactions.c1).not.toBe(initialReplyReactions.c1);
    expect(result.current.replyReactions.c1.r1).not.toBe(initialReplyReactionEntry);
    expect(result.current.replyReactions.c1.r1.disliked).toBe(true);
    expect(result.current.replyReactions.c1.r1.dislikes).toBe(1);
  });
});
