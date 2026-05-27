import { resolveFeedEntity } from "../feedEntityRepository";
import { getOpinionById } from "../../../../repositories/opinion/selectors";
import { buildMockNews } from "../../../../repositories/news/selectors";
import { getForosForTab, getForoById, getForoNewsItems, getForoPublications } from "../../../../features/forums/repositories";
import { getHistoryNews } from "../../../../features/history/repositories/historyRepository";
import { listFeedDocuments, adaptFeedDocumentToUiEntity } from "../feedDocumentRepository";

describe("feedEntityRepository", () => {
  it("resolves a news by id", () => {
    const firstNews = buildMockNews()[0];
    const result = resolveFeedEntity("news", firstNews.id);

    expect(result).toBeTruthy();
    expect(result.id).toBe(firstNews.id);
  });

  it("resolves an opinion by id from global opinions", () => {
    const opinionFeed = listFeedDocuments().find((feed) => feed.type === "opinion");
    const existingOpinion = getOpinionById(opinionFeed.publicId);
    expect(existingOpinion).not.toBeNull();

    const result = resolveFeedEntity("opinion", existingOpinion.id);
    expect(result).toEqual(existingOpinion);
  });

  it("resolves a unified forum opinion by public id", () => {
    const opinionFeed = listFeedDocuments().find(
      (feed) => feed.type === "opinion" && feed.container?.type === "forum"
    );
    expect(opinionFeed).toBeTruthy();

    const result = resolveFeedEntity("opinion", opinionFeed.publicId);
    expect(result).toEqual(adaptFeedDocumentToUiEntity(opinionFeed));
  });

  it("resolves news by id from foro news groups when not news-level", () => {
    const foroId = getForosForTab("inicio")[0]?.id;
    expect(foroId).toBeTruthy();

    const newsGroup = getForoNewsItems(foroId)[0];
    expect(newsGroup).toBeTruthy();

    const result = resolveFeedEntity("news", newsGroup.id);
    expect(result).toEqual(newsGroup);
  });

  it("resolves scoped forum news id with forum metadata", () => {
    const foroId = "alertas-urbanas-en-tiempo-real";
    const forum = getForoById(foroId);
    expect(forum).toBeTruthy();

    const publication = (getForoPublications(foroId) ?? []).find((item) => item.id === "ab-002");
    expect(publication).toBeTruthy();

    const result = resolveFeedEntity("news", publication.id, {
      scopeContext: {
        scopeType: "forum",
        scopeSegment: forum.routeId,
      },
    });

    expect(result).toBeTruthy();
    expect(result.id).toBe("ab-002");
    expect(result.forumId).toBe(foroId);
    expect(result.forum?.id).toBe(foroId);
    expect(result.forum?.routeId).toBe(forum.routeId);
    expect(result.forumName).toBe(forum.title);
    expect(result.forumTitle).toBe(forum.title);
  });

  it("returns null for unknown type or id", () => {
    expect(resolveFeedEntity("invalid", "x")).toBeNull();
    expect(resolveFeedEntity("news", "nonexistent-id")).toBeNull();
  });

  it("resolves history news by id", () => {
    const historyNews = getHistoryNews()[0];
    expect(historyNews).toBeTruthy();

    const result = resolveFeedEntity("news", historyNews.id);
    expect(result).toEqual(historyNews);
  });
});
