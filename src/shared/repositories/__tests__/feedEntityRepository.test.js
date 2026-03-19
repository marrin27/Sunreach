import { resolveFeedEntity } from "../feedEntityRepository";
import { getOpinionById } from "../../data/opinions";
import { buildMockPosts } from "../../api/mocks/posts.mock";
import { getForosForTab, getForoNewsItems, getForoOpinionItems } from "../../../shared/repositories/forumRepository";

describe("feedEntityRepository", () => {
  it("resolves a post by id", () => {
    const firstPost = buildMockPosts()[0];
    const result = resolveFeedEntity("post", firstPost.id);

    expect(result).toBeTruthy();
    expect(result.id).toBe(firstPost.id);
  });

  it("resolves an opinion by id from global opinions", () => {
    const existingOpinion = getOpinionById("opinion-alertas-001");
    expect(existingOpinion).not.toBeNull();

    const result = resolveFeedEntity("opinion", existingOpinion.id);
    expect(result).toEqual(existingOpinion);
  });

  it("resolves an opinion from foro opinion groups when not global", () => {
    const foroId = getForosForTab("inicio")[0]?.id;
    expect(foroId).toBeTruthy();

    const opinionGroup = getForoOpinionItems(foroId)[0];
    expect(opinionGroup).toBeTruthy();

    const result = resolveFeedEntity("opinion", opinionGroup.id);
    expect(result).toEqual(opinionGroup);
  });

  it("resolves news by id from foro news groups when not post-level", () => {
    const foroId = getForosForTab("inicio")[0]?.id;
    expect(foroId).toBeTruthy();

    const newsGroup = getForoNewsItems(foroId)[0];
    expect(newsGroup).toBeTruthy();

    const result = resolveFeedEntity("news", newsGroup.id);
    expect(result).toEqual(newsGroup);
  });

  it("returns null for unknown type or id", () => {
    expect(resolveFeedEntity("invalid", "x")).toBeNull();
    expect(resolveFeedEntity("post", "nonexistent-id")).toBeNull();
  });
});
