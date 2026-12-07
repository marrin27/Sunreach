import { render } from "@testing-library/react";
import Avatar from "../Avatar";

describe("Avatar decorative accessibility", () => {
  it("hides fallback initials when the avatar group already names its users", () => {
    const { container } = render(
      <Avatar displayName="Alex Reader" title="Alex Reader · Local reporter" decorative />
    );
    const wrapper = container.querySelector("span");

    expect(wrapper).toHaveAttribute("title", "Alex Reader · Local reporter");
    expect(wrapper).toHaveAttribute("aria-hidden", "true");
    expect(wrapper).not.toHaveAttribute("role");
    expect(wrapper).not.toHaveAttribute("aria-label");
  });

  it("hides decorative photos and their alt text from assistive technology", () => {
    const { container } = render(
      <Avatar
        avatarUrl="/avatar.png"
        displayName="Alex Reader"
        title="Alex Reader"
        decorative
      />
    );
    const wrapper = container.querySelector("span");
    const image = container.querySelector("img");

    expect(wrapper).toHaveAttribute("aria-hidden", "true");
    expect(image).toHaveAttribute("alt", "");
  });
});
