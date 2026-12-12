import { buildSecondaryMenuItems } from "../secondaryMenuOptions";
import { fireEvent, render, screen } from "@testing-library/react";
import SecondaryOptionsMenu from "../SecondaryOptionsMenu";
import { I18nProvider } from "@/i18n/I18nContext";

describe("buildSecondaryMenuItems", () => {
  it("returns an array of menu items", () => {
    const result = buildSecondaryMenuItems({ onClose: () => {} });
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeGreaterThan(0);
  });

  it("includes mute-content item", () => {
    const result = buildSecondaryMenuItems({ onClose: () => {} });
    const muteContent = result.find((item) => item.id === "mute-content");
    expect(muteContent).toBeDefined();
    expect(muteContent.icon).toBe("fa-solid fa-bell-slash");
    expect(muteContent.labelKey).toBe("secondaryMenu.muteContent");
  });

  it("includes hide-content item", () => {
    const result = buildSecondaryMenuItems({ onClose: () => {} });
    const hideContent = result.find((item) => item.id === "hide-content");
    expect(hideContent).toBeDefined();
    expect(hideContent.icon).toBe("fa-solid fa-eye-slash");
    expect(hideContent.labelKey).toBe("secondaryMenu.hideContent");
  });

  it("includes divider", () => {
    const result = buildSecondaryMenuItems({ onClose: () => {} });
    const divider = result.find((item) => item.type === "divider");
    expect(divider).toBeDefined();
  });

  it("includes subscribe-author item", () => {
    const result = buildSecondaryMenuItems({ onClose: () => {} });
    const subscribe = result.find((item) => item.id === "subscribe-author");
    expect(subscribe).toBeDefined();
    expect(subscribe.icon).toBe("fa-solid fa-user-plus");
  });

  it("includes view-contributions item", () => {
    const result = buildSecondaryMenuItems({ onClose: () => {} });
    const viewContributions = result.find((item) => item.id === "view-contributions");
    expect(viewContributions).toBeDefined();
    expect(viewContributions.icon).toBe("fa-solid fa-layer-group");
  });

  it("includes mute-author item", () => {
    const result = buildSecondaryMenuItems({ onClose: () => {} });
    const muteAuthor = result.find((item) => item.id === "mute-author");
    expect(muteAuthor).toBeDefined();
    expect(muteAuthor.icon).toBe("fa-solid fa-user-slash");
  });

  it("includes translate item", () => {
    const result = buildSecondaryMenuItems({ onClose: () => {} });
    const translate = result.find((item) => item.id === "translate");
    expect(translate).toBeDefined();
    expect(translate.icon).toBe("fa-solid fa-language");
  });

  it("includes search-similar item", () => {
    const result = buildSecondaryMenuItems({ onClose: () => {} });
    const searchSimilar = result.find((item) => item.id === "search-similar");
    expect(searchSimilar).toBeDefined();
    expect(searchSimilar.icon).toBe("fa-solid fa-magnifying-glass");
  });

  it("uses default content label", () => {
    const result = buildSecondaryMenuItems({ onClose: () => {} });
    const muteContent = result.find((item) => item.id === "mute-content");
    expect(muteContent.labelParams).toEqual({ contentLabel: "contenido" });
  });

  it("uses custom content label", () => {
    const result = buildSecondaryMenuItems({
      onClose: () => {},
      contentLabel: "noticia",
    });
    const muteContent = result.find((item) => item.id === "mute-content");
    expect(muteContent.labelParams).toEqual({ contentLabel: "noticia" });
  });

  it("uses default author label", () => {
    const result = buildSecondaryMenuItems({ onClose: () => {} });
    const subscribe = result.find((item) => item.id === "subscribe-author");
    expect(subscribe.labelParams).toEqual({ authorLabel: "user" });
  });

  it("uses custom author label", () => {
    const result = buildSecondaryMenuItems({
      onClose: () => {},
      authorLabel: "autor",
    });
    const subscribe = result.find((item) => item.id === "subscribe-author");
    expect(subscribe.labelParams).toEqual({ authorLabel: "autor" });
  });

  it("calls onClose when item is clicked", () => {
    const onClose = jest.fn();
    const result = buildSecondaryMenuItems({ onClose });
    const muteContent = result.find((item) => item.id === "mute-content");
    muteContent.onClick();
    expect(onClose).toHaveBeenCalled();
  });

  it("handles null onClose gracefully", () => {
    const result = buildSecondaryMenuItems({ onClose: null });
    const muteContent = result.find((item) => item.id === "mute-content");
    expect(() => muteContent.onClick()).not.toThrow();
  });

  it("handles undefined onClose gracefully", () => {
    const result = buildSecondaryMenuItems({});
    const muteContent = result.find((item) => item.id === "mute-content");
    expect(() => muteContent.onClick()).not.toThrow();
  });
});

describe("SecondaryOptionsMenu", () => {
  it("keeps pending actions open and shows a notice without invoking the action", () => {
    const onClick = jest.fn();
    const items = [{ id: "pending-action", label: "Pending action", pending: true, onClick }];

    render(
      <I18nProvider>
        <SecondaryOptionsMenu items={items} />
      </I18nProvider>
    );

    fireEvent.click(screen.getByRole("button", { name: "More options" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Pending action" }));

    expect(onClick).not.toHaveBeenCalled();
    expect(screen.getByRole("menu")).toBeInTheDocument();
    expect(screen.getByRole("note")).toHaveTextContent(
      "This option is not available yet: the backend endpoint is still under development."
    );
  });
});
