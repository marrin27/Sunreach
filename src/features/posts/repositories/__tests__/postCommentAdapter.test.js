import { adaptPostComment } from "../postCommentAdapter";

describe("adaptPostComment", () => {
  it("normalizes nested author summaries and reply threads recursively", () => {
    const result = adaptPostComment({
      _id: "comment-1",
      authorId: "account-1",
      author: {
        _id: "account-1",
        displayName: "Comment Author",
        handle: "@comment-author",
        avatarUrl: "author.jpg",
      },
      text: "Parent",
      replies: [
        {
          _id: "reply-1",
          createdBy: {
            userId: "account-2",
            displayName: "Reply Author",
            handle: "@reply-author",
            avatar: "reply.jpg",
          },
          text: "Reply",
          replies: [{ _id: "reply-2", text: "Nested reply" }],
        },
      ],
    });

    expect(result).toMatchObject({
      id: "comment-1",
      authorId: "account-1",
      displayName: "Comment Author",
      handle: "@comment-author",
      avatarUrl: "author.jpg",
      replies: [
        {
          id: "reply-1",
          authorId: "account-2",
          displayName: "Reply Author",
          handle: "@reply-author",
          avatarUrl: "reply.jpg",
          replies: [{ id: "reply-2", text: "Nested reply", replies: [] }],
        },
      ],
    });
  });

  it("does not mistake the comment id for an author id", () => {
    const result = adaptPostComment({ _id: "comment-only", text: "No author info" });

    expect(result).toMatchObject({
      id: "comment-only",
      displayName: "",
      handle: "",
      avatarUrl: null,
    });
    expect(result.authorId).toBeUndefined();
  });
});
