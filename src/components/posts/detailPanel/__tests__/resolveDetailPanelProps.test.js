import { resolveDetailPanelProps } from "../resolveDetailPanelProps";

const t = (key, params, fallback) => fallback;

describe("resolveDetailPanelProps", () => {
  it("lets adapter panel props win over caller props", () => {
    const resolved = resolveDetailPanelProps({
      panelProps: { showReputation: false, allowContribution: false },
      props: { showReputation: true, allowContribution: true },
      t,
    });

    expect(resolved.showReputation).toBe(false);
    expect(resolved.allowContribution).toBe(false);
  });

  it("lets caller props supply an option the adapter leaves unset", () => {
    const resolved = resolveDetailPanelProps({
      panelProps: {},
      props: { showReputation: false },
      t,
    });

    expect(resolved.showReputation).toBe(false);
  });

  it("falls back to built-in defaults when neither source sets an option", () => {
    const resolved = resolveDetailPanelProps({ panelProps: null, props: {}, t });

    expect(resolved.allowContribution).toBe(true);
    expect(resolved.showReputation).toBe(true);
    expect(resolved.hideConversation).toBe(false);
    expect(resolved.showPageLabel).toBe(true);
    expect(resolved.entityType).toBe("news");
    expect(resolved.title).toBe("Noticia");
    expect(resolved.backButtonAriaLabel).toBe("Back to previous view");
  });

  it("lets the adapter config type outrank everything for entityType", () => {
    const resolved = resolveDetailPanelProps({
      panelProps: { entityType: "opinion" },
      configType: "news",
      props: { entityType: "opinion" },
      t,
    });

    expect(resolved.entityType).toBe("news");
  });

  it("reads entityType from adapter panel props when the config has no type", () => {
    const resolved = resolveDetailPanelProps({
      panelProps: { entityType: "opinion" },
      configType: null,
      props: {},
      t,
    });

    expect(resolved.entityType).toBe("opinion");
  });

  it("merges contentComponentProps instead of replacing either level", () => {
    const resolved = resolveDetailPanelProps({
      panelProps: { contentComponentProps: { showActions: true, mediaViewerProps: { a: 1 } } },
      props: { contentComponentProps: { mediaViewerProps: { b: 2 }, showTone: false } },
      t,
    });

    // Adapter level wins key-by-key, but caller-only keys survive.
    expect(resolved.contentComponentProps.showActions).toBe(true);
    expect(resolved.contentComponentProps.showTone).toBe(false);
    expect(resolved.contentComponentProps.mediaViewerProps).toEqual({ a: 1 });
  });

  it("returns stable keys regardless of which source supplied them", () => {
    const resolved = resolveDetailPanelProps({ panelProps: null, props: {}, t });

    expect(Object.keys(resolved).sort()).toEqual([
      "allowContribution",
      "backButtonAriaLabel",
      "commentComposerExtras",
      "contentComponentProps",
      "entityType",
      "hideConversation",
      "renderAfterNews",
      "replyModalProps",
      "secondaryMeta",
      "showPageLabel",
      "showReputation",
      "title",
    ]);
  });

  it("normalizes absent object options to null", () => {
    const resolved = resolveDetailPanelProps({ panelProps: null, props: {}, t });

    expect(resolved.commentComposerExtras).toBeNull();
    expect(resolved.replyModalProps).toBeNull();
    expect(resolved.renderAfterNews).toBeNull();
    expect(resolved.secondaryMeta).toBeNull();
  });

  it("does not treat a falsy adapter value as absent", () => {
    const resolved = resolveDetailPanelProps({
      panelProps: { showReputation: false },
      props: { showReputation: true },
      t,
    });

    expect(resolved.showReputation).toBe(false);
  });
});
