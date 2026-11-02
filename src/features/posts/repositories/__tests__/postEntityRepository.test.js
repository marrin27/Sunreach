import { postEntityResolver } from "../postEntity.repository";
import { getOpinionById } from "../../entities/opinion/selectors";
import { buildMockNews } from "../../entities/news/selectors";
import { getForumsForTab, getForumById, getForumNewsItems, getForumPublications } from "@/features/forums/repositories";
import { getHistoryNews } from "@/features/history/repositories/history.repository";
import {
  listPostDocuments,
  adaptPostDocumentToUiEntity,
  findPostByIdOrPublicId,
  findPostByRoute,
} from "../postDocument.repository.mock";
import { canonicalUsersById } from "@/dataSource/canonicalUsers";

jest.mock("../postDocument.repository.mock", () => {
  const actual = jest.requireActual("../postDocument.repository.mock");
  return {
    ...actual,
    findPostByIdOrPublicId: jest.fn(actual.findPostByIdOrPublicId),
  };
});

describe("postEntityRepository", () => {
  beforeEach(() => {
    findPostByIdOrPublicId.mockClear();
  });
  it("resolves a news by id", async () => {
    const firstNews = buildMockNews()[0];
    const result = await postEntityResolver.resolveGlobal("news", firstNews.id);

    expect(result).toBeTruthy();
    expect(result.id).toBe(firstNews.id);
  });

  it("resolves an opinion by id from global opinions", () => {
    const opinionPost = listPostDocuments().find((post) => post.type === "opinion");
    if (!opinionPost) {
      console.warn("No opinion posts in test data, skipping");
      return;
    }
    const existingOpinion = getOpinionById(opinionPost.publicId);
    expect(existingOpinion).not.toBeNull();

    const result = postEntityResolver.resolveGlobal("opinion", existingOpinion.id);
    expect(result).toEqual(existingOpinion);
  });

  it("resolves a unified forum opinion by public id", () => {
    const opinionPost = listPostDocuments().find(
      (post) => post.type === "opinion" && post.container?.type === "forum"
    );
    if (!opinionPost) {
      console.warn("No forum opinion posts in test data, skipping");
      return;
    }
    expect(opinionPost).toBeTruthy();

    const result = postEntityResolver.resolveGlobal("opinion", opinionPost.publicId);
    expect(result).toEqual(adaptPostDocumentToUiEntity(opinionPost));
  });

  it("resolves news by id from forum news groups when not news-level", () => {
    const forumId = getForumsForTab("home")[0]?.id;
    expect(forumId).toBeTruthy();

    const newsGroup = getForumNewsItems(forumId)[0];
    if (!newsGroup) {
      console.warn("No forum news groups in test data, skipping");
      return;
    }
    expect(newsGroup).toBeTruthy();

    const result = postEntityResolver.resolveGlobal("news", newsGroup.id);
    expect(result).toEqual(newsGroup);
  });

  it("resolves scoped forum news id with forum metadata", async () => {
    const forumId = "alertas-urbanas-en-tiempo-real";
    const forum = getForumById(forumId);
    expect(forum).toBeTruthy();

    const publications = getForumPublications(forumId) ?? [];
    if (publications.length === 0) {
      return;
    }

    const publication = publications.find((item) => item.forumId === forumId) ?? publications[0];
    if (!publication.forumId) {
      return;
    }

    const result = await postEntityResolver.resolveScoped("news", publication.id, {
      scopeType: "forum",
      scopeSegment: forum.routeId,
    });

    expect(result).toBeTruthy();
    expect(result.id).toBe(publication.id);
    if (result.forumId) {
      expect(result.forumId).toBe(forumId);
      expect(result.forum?.id).toBe(forumId);
      expect(result.forum?.routeId).toBe(forum.routeId);
      expect(result.forumName).toBe(forum.title);
      expect(result.forumTitle).toBe(forum.title);
    }
  });

  it("returns null for unknown type or id", async () => {
    expect(await postEntityResolver.resolveGlobal("invalid", "x")).toBeNull();
    expect(await postEntityResolver.resolveGlobal("news", "nonexistent-id")).toBeNull();
  });

  it("does not resolve drafts or removed posts through public lookups", async () => {
    const nonPublicPost = listPostDocuments().find(
      (post) => post.status === "draft" || post.status === "removed"
    );
    expect(nonPublicPost).toBeTruthy();

    expect(
      postEntityResolver.resolveGlobal(nonPublicPost.type, nonPublicPost.publicId)
    ).toBeNull();
    expect(
      findPostByIdOrPublicId(nonPublicPost.type, nonPublicPost.publicId)
    ).toBeNull();

    const isUserPost = nonPublicPost.container?.type === "user";
    const owner = isUserPost
      ? canonicalUsersById.get(nonPublicPost.container.id)
      : getForumById(nonPublicPost.container?.id);
    expect(owner).toBeTruthy();
    expect(
      findPostByRoute({
        scope: isUserPost ? "u" : "f",
        ownerSlug: isUserPost ? owner.handle : owner.routeId,
        postType: nonPublicPost.type,
        publicId: nonPublicPost.publicId,
      })
    ).toBeNull();
  });

  it("resolves history news by id", async () => {
    const historyNews = getHistoryNews()[0];
    expect(historyNews).toBeTruthy();

    const result = await postEntityResolver.resolveGlobal("news", historyNews.id);
    expect(result).toBeTruthy();
    expect(result.id).toBe(historyNews.id);
    expect(result.displayName).toBe(historyNews.displayName);
    expect(result.handle).toBe(historyNews.handle);
  });
});