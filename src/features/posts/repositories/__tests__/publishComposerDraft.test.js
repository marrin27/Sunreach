import { publishComposerDraft } from "../publishComposerDraft";

describe("publishComposerDraft", () => {
  it("publishes news without navigating and reports whether Home should append it", async () => {
    const createdNews = { id: "news-1" };
    const createNews = jest.fn().mockResolvedValue(createdNews);

    await expect(publishComposerDraft({ text: "News" }, { createNews })).resolves.toEqual({
      createdItem: createdNews,
      createdType: "news",
      forumOnly: false,
      shouldAppendToTimeline: true,
    });

    expect(createNews).toHaveBeenCalledWith({ text: "News" });
  });

  it("does not append forum-only posts to the Home timeline", async () => {
    const createdNews = { id: "news-2" };
    const createNews = jest.fn().mockResolvedValue(createdNews);

    await expect(
      publishComposerDraft(
        { text: "Forum news", forumVisibility: { onlyInForum: true, forumIds: ["forum-1"] } },
        { createNews }
      )
    ).resolves.toMatchObject({
      createdItem: createdNews,
      forumOnly: true,
      shouldAppendToTimeline: false,
    });
  });
});
