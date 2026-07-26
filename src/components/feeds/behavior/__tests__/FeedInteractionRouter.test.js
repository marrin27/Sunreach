import {
  FEED_INTERACTION_ACTION,
  FEED_INTERACTION_RESULT,
  resolveFeedInteraction,
} from "../FeedInteractionRouter";

const entity = { id: "news-1", text: "News" };
const media = { id: "media-1", type: "photo", url: "https://example.com/image.jpg" };
const profile = { handle: "@ana" };

describe("FeedInteractionRouter", () => {
  it("media-click siempre resuelve OPEN_MEDIA", () => {
    expect(
      resolveFeedInteraction({
        action: FEED_INTERACTION_ACTION.media,
        entity,
        media,
        contract: { onOpenDetail: jest.fn() },
        capabilities: { canOpenDetail: true },
      }).type
    ).toBe(FEED_INTERACTION_RESULT.openMedia);
  });

  it("card-click resuelve OPEN_DETAIL", () => {
    expect(
      resolveFeedInteraction({
        action: FEED_INTERACTION_ACTION.card,
        entity,
        contract: { onOpenDetail: jest.fn() },
      }).type
    ).toBe(FEED_INTERACTION_RESULT.openDetail);
  });

  it("profile-click resuelve OPEN_PROFILE", () => {
    expect(
      resolveFeedInteraction({
        action: FEED_INTERACTION_ACTION.profile,
        entity,
        profile,
        contract: { onOpenProfile: jest.fn() },
      }).type
    ).toBe(FEED_INTERACTION_RESULT.openProfile);
  });

  it("action-click no abre detalle", () => {
    expect(
      resolveFeedInteraction({
        action: FEED_INTERACTION_ACTION.action,
        entity,
        contract: { onOpenDetail: jest.fn() },
        capabilities: { canOpenDetail: true },
      }).type
    ).not.toBe(FEED_INTERACTION_RESULT.openDetail);
  });

  it("link-click no abre detalle", () => {
    expect(
      resolveFeedInteraction({
        action: FEED_INTERACTION_ACTION.link,
        entity,
        contract: { onOpenDetail: jest.fn() },
        capabilities: { canOpenDetail: true },
      }).type
    ).toBe(FEED_INTERACTION_RESULT.noop);
  });

  it("media-click no cae en OPEN_DETAIL aunque exista onOpenDetail", () => {
    expect(
      resolveFeedInteraction({
        action: FEED_INTERACTION_ACTION.media,
        entity,
        media,
        contract: { onOpenDetail: jest.fn() },
      }).type
    ).toBe(FEED_INTERACTION_RESULT.openMedia);
  });

  it("si falta onOpenMedia usa un fallback definido por OPEN_MEDIA", () => {
    const result = resolveFeedInteraction({
      action: FEED_INTERACTION_ACTION.media,
      entity,
      media,
      contract: {},
    });

    expect(result.type).toBe(FEED_INTERACTION_RESULT.openMedia);
    expect(result.contract.onOpenMedia).toBeNull();
  });
});
