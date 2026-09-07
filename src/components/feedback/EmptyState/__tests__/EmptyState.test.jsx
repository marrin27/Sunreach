import { render, screen, fireEvent } from "@testing-library/react";
import fs from "fs";
import path from "path";

import EmptyState from "../EmptyState";

describe("EmptyState", () => {
  test("renders the title as an h2 with no description or CTA when only title is provided", () => {
    render(<EmptyState title="Nothing here yet" />);

    const heading = screen.getByRole("heading", { level: 2, name: "Nothing here yet" });
    expect(heading).toBeInTheDocument();

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  test("renders the complete grammar (icon, iconLabel, title, description, CTA) when all props are provided", () => {
    const onAction = jest.fn();
    render(
      <EmptyState
        icon="fa-solid fa-user-group"
        iconLabel="Following"
        title="You are not following anyone"
        description="Follow users to see their updates here."
        actionLabel="Discover users"
        onAction={onAction}
      />
    );

    const iconWrapper = screen.getByLabelText("Following");
    expect(iconWrapper.querySelector("i")).toHaveClass("fa-solid", "fa-user-group");
    expect(iconWrapper).not.toHaveAttribute("aria-hidden");

    expect(screen.getByRole("heading", { level: 2, name: "You are not following anyone" })).toBeInTheDocument();
    expect(screen.getByText("Follow users to see their updates here.")).toBeInTheDocument();

    const cta = screen.getByRole("button", { name: "Discover users" });
    fireEvent.click(cta);
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  test("does not render a CTA when only actionLabel (without onAction) is provided", () => {
    render(<EmptyState title="Empty" actionLabel="Do something" />);

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  test("does not render a CTA when only onAction (without actionLabel) is provided", () => {
    render(<EmptyState title="Empty" onAction={jest.fn()} />);

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  test("omits aria-label and marks icon hidden when iconLabel is absent", () => {
    const { container } = render(
      <EmptyState icon="fa-solid fa-newspaper" title="No content" />
    );

    const iconSpan = container.querySelector(".icon");
    expect(iconSpan).toHaveAttribute("aria-hidden", "true");
    expect(iconSpan).not.toHaveAttribute("aria-label");
  });

  test("includes the mobile padding rule in the CSS module", () => {
    const css = fs.readFileSync(path.resolve(__dirname, "../EmptyState.module.css"), "utf8");
    expect(css).toMatch(/@media\s*\(max-width:\s*768px\)/);
    expect(css).toMatch(/padding:\s*48px\s+20px/);
  });

  test("renders the description paragraph with the correct class", () => {
    const { container } = render(
      <EmptyState
        icon="fa-solid fa-bell"
        title="No notifications"
        description="You have no notifications yet."
      />
    );

    const description = container.querySelector(".description");
    expect(description).toHaveTextContent("You have no notifications yet.");
  });

  test("does not render description element when description prop is omitted", () => {
    const { container } = render(<EmptyState title="No description" />);

    expect(container.querySelector(".description")).not.toBeInTheDocument();
  });
});
