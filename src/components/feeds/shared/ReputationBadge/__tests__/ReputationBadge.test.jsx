import { render } from "@testing-library/react";
import fs from "fs";
import path from "path";

import ReputationBadge from "../ReputationBadge";

describe("ReputationBadge", () => {
  const baseProps = { label: "Developing" };

  const getBadge = () => document.querySelector("[data-severity]");

  test("renders both data-severity and data-status attributes when status is provided", () => {
    render(<ReputationBadge {...baseProps} severity="info" status="developing" />);

    const badge = getBadge();
    expect(badge).toHaveAttribute("data-severity", "info");
    expect(badge).toHaveAttribute("data-status", "developing");
  });

  test("falls back to neutral severity when severity is omitted", () => {
    render(<ReputationBadge {...baseProps} status="developing" />);

    const badge = getBadge();
    expect(badge).toHaveAttribute("data-severity", "neutral");
    expect(badge).toHaveAttribute("data-status", "developing");
  });

  test("omits data-status attribute when status is not provided", () => {
    render(<ReputationBadge {...baseProps} severity="warning" />);

    const badge = getBadge();
    expect(badge).toHaveAttribute("data-severity", "warning");
    expect(badge).not.toHaveAttribute("data-status");
  });

  test("does not render the badge when label is missing", () => {
    const { container } = render(<ReputationBadge severity="info" status="developing" />);
    expect(container.querySelector("[data-severity]")).not.toBeInTheDocument();
  });

  test("resolves the developing-info color via the data-status CSS rule", () => {
    const css = fs.readFileSync(
      path.resolve(__dirname, "../ReputationBadge.module.css"),
      "utf8"
    );
    expect(css).toMatch(
      /\.statusLabel\[data-severity="info"\]\[data-status="developing"\]\s*\{[^}]*color:\s*#[7c3aed][^}]*\}/
    );

    const style = document.createElement("style");
    style.textContent =
      '.statusLabel[data-severity="info"][data-status="developing"] { color: #7c3aed; }';
    document.head.appendChild(style);

    render(<ReputationBadge {...baseProps} severity="info" status="developing" />);
    const badge = getBadge();
    expect(getComputedStyle(badge).color).toBe("rgb(124, 58, 237)");

    style.remove();
  });
});
