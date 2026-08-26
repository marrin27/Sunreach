import {
  buildFeedComposerPayload,
  evaluateComposerEntry,
  hasInvalidComposerEntries,
  markComposerDraftValidation,
} from "../payload/feedComposerPayload";
import { createComposerDraft, createComposerEntry } from "../state/feedComposerDraft";

function buildDraft(overrides = {}) {
  return {
    ...createComposerDraft(),
    contentValue: "  Main text  ",
    mediaItems: [],
    linkItems: [],
    topicValue: "",
    pages: [],
    ...overrides,
  };
}

describe("feedComposerPayload", () => {
  it("builds payload with simple text", () => {
    const payload = buildFeedComposerPayload({
      composerDraft: buildDraft(),
      composerMode: "news",
      opinionType: "default",
    });

    expect(payload).toEqual({
      mode: "news",
      opinion: null,
      topic: null,
      text: "Main text",
      media: [],
      links: [],
      forumVisibility: null,
      pages: [],
    });
  });

  it("builds payload with link and forumVisibility", () => {
    const payload = buildFeedComposerPayload({
      composerDraft: buildDraft({
        linkItems: [{ id: "link-1", url: "https://news.local/context" }],
      }),
      composerMode: "news",
      selectedForumIds: ["forum-1"],
    });

    expect(payload.links).toEqual(["https://news.local/context"]);
    expect(payload.forumVisibility).toEqual({
      forumIds: ["forum-1"],
      onlyInForum: true,
    });
  });

  it("builds payload with media and pages", () => {
    const payload = buildFeedComposerPayload({
      composerDraft: buildDraft({
        mediaItems: [
          {
            id: "media-1",
            name: "photo.jpg",
            type: "image",
            previewUrl: "blob:photo",
            aspectRatio: "1 / 1",
            objectFit: "cover",
            crop: { rect: { x: 0, y: 0, width: 1, height: 1 }, zoom: 1 },
          },
        ],
        pages: [
          {
            ...createComposerEntry(),
            contentValue: " Extra page ",
            topicValue: "  context  ",
            linkItems: [{ id: "link-page", url: "https://news.local/page" }],
          },
        ],
      }),
      composerMode: "news",
      timestampFactory: () => 123,
    });

    expect(payload.media).toEqual([
      {
        id: "media-1",
        name: "photo.jpg",
        type: "image",
        previewUrl: "blob:photo",
        aspectRatio: "1 / 1",
        objectFit: "cover",
        crop: { rect: { x: 0, y: 0, width: 1, height: 1 }, zoom: 1 },
      },
    ]);
    expect(payload.pages).toEqual([
      {
        id: "draft-page-modal-0-123",
        topic: "context",
        text: "Extra page",
        media: [],
        links: ["https://news.local/page"],
      },
    ]);
  });

  it("builds payload with poll or poll null based on opinionType", () => {
    const pollPayload = {
      options: ["Audio", "Text"],
      allowsMultiple: true,
      endsAt: "2026-01-01T00:00:00.000Z",
    };
    const pollOpinion = buildFeedComposerPayload({
      composerDraft: buildDraft(),
      composerMode: "opinion",
      opinionType: "poll",
      pollPayload,
    });
    const defaultOpinion = buildFeedComposerPayload({
      composerDraft: buildDraft(),
      composerMode: "opinion",
      opinionType: "default",
      pollPayload,
    });

    expect(pollOpinion.opinion).toEqual({ type: "poll", poll: pollPayload });
    expect(defaultOpinion.opinion).toEqual({ type: "default", poll: null });
  });

  it("detects invalid entries and marks publication errors", () => {
    const invalidDraft = buildDraft({
      contentValue: "",
      mediaItems: [],
      linkItems: [],
      pages: [
        {
          ...createComposerEntry(),
          contentValue: "Page without attachment",
          mediaItems: [],
          linkItems: [],
        },
      ],
    });
    const entries = [invalidDraft, ...invalidDraft.pages];

    expect(hasInvalidComposerEntries(entries, { shouldRequireAttachments: true })).toBe(true);
    expect(evaluateComposerEntry(invalidDraft).contentIsEmpty).toBe(true);

    const marked = markComposerDraftValidation(invalidDraft, {
      shouldRequireAttachments: true,
    });

    expect(marked.contentError).toBe(true);
    expect(marked.attachmentError).toBe(true);
    expect(marked.pages[0].contentError).toBe(false);
    expect(marked.pages[0].attachmentError).toBe(true);
  });
});

