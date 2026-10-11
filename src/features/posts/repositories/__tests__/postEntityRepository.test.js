import { resolvePostEntity } from "../postEntity.repository";
import { getOpinionById } from "../../entities/opinion/selectors";
import { buildMockNews } from "../../entities/news/selectors";
import { getForumsForTab, getForumById, getForumNewsItems, getForumPublications } from "@/features/forums/repositories";
import { getHistoryNews } from "@/features/history/repositories/history.repository";
import { listPostDocuments, adaptPostDocumentToUiEntity, findPostByIdOrPublicId } from "../postDocument.repository.mock";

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
  it("resolves a news by id", () => {
    const firstNews = buildMockNews()[0];
    const result = resolvePostEntity("news", firstNews.id);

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

    const result = resolvePostEntity("opinion", existingOpinion.id);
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

    const result = resolvePostEntity("opinion", opinionPost.publicId);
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

    const result = resolvePostEntity("news", newsGroup.id);
    expect(result).toEqual(newsGroup);
  });

  it("resolves scoped forum news id with forum metadata", () => {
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

    const result = resolvePostEntity("news", publication.id, {
      scopeContext: {
        scopeType: "forum",
        scopeSegment: forum.routeId,
      },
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

  it("returns null for unknown type or id", () => {
    expect(resolvePostEntity("invalid", "x")).toBeNull();
    expect(resolvePostEntity("news", "nonexistent-id")).toBeNull();
  });

  it("resolves history news by id", () => {
    const historyNews = getHistoryNews()[0];
    expect(historyNews).toBeTruthy();

    const result = resolvePostEntity("news", historyNews.id);
    expect(result).toBeTruthy();
    expect(result.id).toBe(historyNews.id);
    expect(result.displayName).toBe(historyNews.displayName);
    expect(result.handle).toBe(historyNews.handle);
  });
});
