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
    contentValue: "  Texto principal  ",
    mediaItems: [],
    linkItems: [],
    topicValue: "",
    pages: [],
    ...overrides,
  };
}

describe("feedComposerPayload", () => {
  it("construye payload con texto simple", () => {
    const payload = buildFeedComposerPayload({
      composerDraft: buildDraft(),
      composerMode: "noticia",
      opinionType: "default",
    });

    expect(payload).toEqual({
      mode: "noticia",
      opinion: null,
      topic: null,
      text: "Texto principal",
      media: [],
      links: [],
      forumVisibility: null,
      pages: [],
    });
  });

  it("construye payload con enlace y forumVisibility", () => {
    const payload = buildFeedComposerPayload({
      composerDraft: buildDraft({
        linkItems: [{ id: "link-1", url: "https://noticias.local/contexto" }],
      }),
      composerMode: "noticia",
      selectedForumIds: ["forum-1"],
    });

    expect(payload.links).toEqual(["https://noticias.local/contexto"]);
    expect(payload.forumVisibility).toEqual({
      forumIds: ["forum-1"],
      onlyInForum: true,
    });
  });

  it("construye payload con media y paginas", () => {
    const payload = buildFeedComposerPayload({
      composerDraft: buildDraft({
        mediaItems: [
          {
            id: "media-1",
            name: "foto.jpg",
            type: "image",
            previewUrl: "blob:foto",
            aspectRatio: "1 / 1",
            objectFit: "cover",
            crop: { rect: { x: 0, y: 0, width: 1, height: 1 }, zoom: 1 },
          },
        ],
        pages: [
          {
            ...createComposerEntry(),
            contentValue: " Página extra ",
            topicValue: "  contexto  ",
            linkItems: [{ id: "link-page", url: "https://noticias.local/page" }],
          },
        ],
      }),
      composerMode: "noticia",
      timestampFactory: () => 123,
    });

    expect(payload.media).toEqual([
      {
        id: "media-1",
        name: "foto.jpg",
        type: "image",
        previewUrl: "blob:foto",
        aspectRatio: "1 / 1",
        objectFit: "cover",
        crop: { rect: { x: 0, y: 0, width: 1, height: 1 }, zoom: 1 },
      },
    ]);
    expect(payload.pages).toEqual([
      {
        id: "draft-page-modal-0-123",
        topic: "contexto",
        text: "Página extra",
        media: [],
        links: ["https://noticias.local/page"],
      },
    ]);
  });

  it("construye payload con poll o poll null segun opinionType", () => {
    const pollPayload = {
      options: ["Audio", "Texto"],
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

  it("detecta entradas invalidas y marca errores de publicacion", () => {
    const invalidDraft = buildDraft({
      contentValue: "",
      mediaItems: [],
      linkItems: [],
      pages: [
        {
          ...createComposerEntry(),
          contentValue: "Página sin adjunto",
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

