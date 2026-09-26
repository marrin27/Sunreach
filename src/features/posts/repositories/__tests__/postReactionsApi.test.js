import httpClient from "@/api/httpClient";
import {
  deletePostItemVote,
  normalizePostReactionResponse,
  repostPostItem,
  votePostItem,
} from "../postReactionsApi";

jest.mock("@/api/httpClient", () => ({
  __esModule: true,
  default: {
    delete: jest.fn(),
    post: jest.fn(),
  },
  isMockApiMode: jest.fn(),
}));

describe("post reactions api compatibility", () => {
  beforeEach(() => {
    httpClient.delete.mockReset();
    httpClient.post.mockReset();
  });

  it("posts vote changes to the backend endpoint", async () => {
    httpClient.post.mockResolvedValueOnce({
      postId: "news-1",
      userId: "user-1",
      entityType: "news",
      kind: "vote",
      value: 1,
      createdAt: "2026-05-25T17:46:23.842Z",
      updatedAt: "2026-05-25T17:46:23.842Z",
    });

    const result = await votePostItem({
      scope: "u",
      ownerSlug: "agendacultural",
      postType: "news",
      publicId: "news-1",
      value: 1,
    });

    expect(httpClient.post).toHaveBeenCalledWith(
      "/posts/u/agendacultural/news/news-1/vote",
      {
        value: 1,
      }
    );
    expect(result).toEqual({
      postId: "news-1",
      userId: "user-1",
      entityType: "news",
      kind: "vote",
      value: 1,
      createdAt: "2026-05-25T17:46:23.842Z",
      updatedAt: "2026-05-25T17:46:23.842Z",
    });
  });

  it("posts repost changes to the backend endpoint", async () => {
    httpClient.post.mockResolvedValueOnce({
      postId: "opinion-1",
      userId: "user-1",
      entityType: "opinion",
      kind: "repost",
      value: 1,
    });

    const result = await repostPostItem({
      routeParams: {
        scope: "f",
        ownerSlug: "ciberseguridad",
        postType: "opinion",
        publicId: "opinion-1",
      },
    });

    expect(httpClient.post).toHaveBeenCalledWith(
      "/posts/f/ciberseguridad/opinion/opinion-1/repost"
    );
    expect(result).toMatchObject({
      postId: "opinion-1",
      userId: "user-1",
      entityType: "opinion",
      kind: "repost",
      value: 1,
    });
  });

  it("deletes the authenticated user vote through the backend endpoint", async () => {
    httpClient.delete.mockResolvedValueOnce(null);

    const result = await deletePostItemVote({
      entity: {
        publicId: "news-1",
        type: "news",
        createdBy: {
          handle: "@AgendaCultural",
        },
      },
    });

    expect(httpClient.delete).toHaveBeenCalledWith(
      "/posts/u/agendacultural/news/news-1/vote"
    );
    expect(result).toEqual({
      postId: "news-1",
      userId: null,
      entityType: "news",
      kind: "vote",
      value: 0,
      createdAt: null,
      updatedAt: null,
    });
  });

  it("validates supported entity types and vote values before sending", async () => {
    await expect(
      votePostItem({
        scope: "x",
        ownerSlug: "agendacultural",
        postType: "news",
        publicId: "news-1",
        value: 1,
      })
    ).rejects.toThrow("Could not resolve public post route.");
    await expect(
      votePostItem({
        scope: "u",
        ownerSlug: "agendacultural",
        postType: "news",
        publicId: "news-1",
        value: 0,
      })
    ).rejects.toThrow("El valor del voto debe ser -1 o 1.");
    expect(httpClient.post).not.toHaveBeenCalled();
  });

  it("normalizes missing backend fields without inventing business data", () => {
    expect(normalizePostReactionResponse({})).toEqual({
      postId: null,
      userId: null,
      entityType: null,
      kind: null,
      value: 0,
      createdAt: null,
      updatedAt: null,
    });
  });
});
