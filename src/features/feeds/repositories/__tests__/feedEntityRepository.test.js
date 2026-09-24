import { resolveFeedEntity } from "../feedEntity.repository";
import { getOpinionById } from "../../entities/opinion/selectors";
import { buildMockNews } from "../../entities/news/selectors";
import { getForumsForTab, getForumById, getForumNewsItems, getForumPublications } from "@/features/forums/repositories";
import { getHistoryNews } from "@/features/history/repositories/history.repository";
import { listFeedDocuments, adaptFeedDocumentToUiEntity, findFeedByIdOrPublicId } from "../feedDocument.repository.mock";

jest.mock("../feedDocument.repository.mock", () => {
  const actual = jest.requireActual("../feedDocument.repository.mock");
  return {
    ...actual,
    findFeedByIdOrPublicId: jest.fn(actual.findFeedByIdOrPublicId),
  };
});

describe("feedEntityRepository", () => {
  beforeEach(() => {
    findFeedByIdOrPublicId.mockClear();
  });
  it("resolves a news by id", () => {
    const firstNews = buildMockNews()[0];
    const result = resolveFeedEntity("news", firstNews.id);

    expect(result).toBeTruthy();
    expect(result.id).toBe(firstNews.id);
  });

  it("resolves an opinion by id from global opinions", () => {
    const opinionFeed = listFeedDocuments().find((post) => post.type === "opinion");
    const existingOpinion = getOpinionById(opinionFeed.publicId);
    expect(existingOpinion).not.toBeNull();

    const result = resolveFeedEntity("opinion", existingOpinion.id);
    expect(result).toEqual(existingOpinion);
  });

  it("resolves a unified forum opinion by public id", () => {
    const opinionFeed = listFeedDocuments().find(
      (post) => post.type === "opinion" && post.container?.type === "forum"
    );
    expect(opinionFeed).toBeTruthy();

    const result = resolveFeedEntity("opinion", opinionFeed.publicId);
    expect(result).toEqual(adaptFeedDocumentToUiEntity(opinionFeed));
  });

  it("resolves news by id from forum news groups when not news-level", () => {
    const forumId = getForumsForTab("home")[0]?.id;
    expect(forumId).toBeTruthy();

    const newsGroup = getForumNewsItems(forumId)[0];
    expect(newsGroup).toBeTruthy();

    const result = resolveFeedEntity("news", newsGroup.id);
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

    const result = resolveFeedEntity("news", publication.id, {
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
    expect(resolveFeedEntity("invalid", "x")).toBeNull();
    expect(resolveFeedEntity("news", "nonexistent-id")).toBeNull();
  });

  it("resolves history news by id", () => {
    const historyNews = getHistoryNews()[0];
    expect(historyNews).toBeTruthy();

    const result = resolveFeedEntity("news", historyNews.id);
    expect(result).toBeTruthy();
    expect(result.id).toBe(historyNews.id);
    expect(result.displayName).toBe(historyNews.displayName);
    expect(result.handle).toBe(historyNews.handle);
  });
});
