import {
  POST_INTERACTION_ACTION,
  POST_INTERACTION_RESULT,
  resolvePostInteraction,
} from "../PostInteractionRouter";

const entity = { id: "news-1", text: "News" };
const media = { id: "media-1", type: "photo", url: "https://example.com/image.jpg" };
const profile = { handle: "@ana" };

describe("PostInteractionRouter", () => {
  it("media-click always resolves OPEN_MEDIA", () => {
    expect(
      resolvePostInteraction({
        action: POST_INTERACTION_ACTION.media,
        entity,
        media,
        contract: { onOpenDetail: jest.fn() },
        capabilities: { canOpenDetail: true },
      }).type
    ).toBe(POST_INTERACTION_RESULT.openMedia);
  });

  it("card-click resolves OPEN_DETAIL", () => {
    expect(
      resolvePostInteraction({
        action: POST_INTERACTION_ACTION.card,
        entity,
        contract: { onOpenDetail: jest.fn() },
      }).type
    ).toBe(POST_INTERACTION_RESULT.openDetail);
  });

  it("profile-click resolves OPEN_PROFILE", () => {
    expect(
      resolvePostInteraction({
        action: POST_INTERACTION_ACTION.profile,
        entity,
        profile,
        contract: { onOpenProfile: jest.fn() },
      }).type
    ).toBe(POST_INTERACTION_RESULT.openProfile);
  });

  it("link-click does not open detail", () => {
    expect(
      resolvePostInteraction({
        action: POST_INTERACTION_ACTION.link,
        entity,
        contract: { onOpenDetail: jest.fn() },
        capabilities: { canOpenDetail: true },
      }).type
    ).toBe(POST_INTERACTION_RESULT.noop);
  });

  it("media-click does not fall into OPEN_DETAIL even if onOpenDetail exists", () => {
    expect(
      resolvePostInteraction({
        action: POST_INTERACTION_ACTION.media,
        entity,
        media,
        contract: { onOpenDetail: jest.fn() },
      }).type
    ).toBe(POST_INTERACTION_RESULT.openMedia);
  });

  it("if onOpenMedia is missing it uses a fallback defined by OPEN_MEDIA", () => {
    const result = resolvePostInteraction({
      action: POST_INTERACTION_ACTION.media,
      entity,
      media,
      contract: {},
    });

    expect(result.type).toBe(POST_INTERACTION_RESULT.openMedia);
    expect(result.contract.onOpenMedia).toBeNull();
  });
});
