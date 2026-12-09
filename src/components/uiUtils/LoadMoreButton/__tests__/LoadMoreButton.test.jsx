import { fireEvent, render, screen } from "@testing-library/react";
import LoadMoreButton from "../LoadMoreButton";

describe("LoadMoreButton", () => {
  it("renders the default label and calls onClick", () => {
    const onClick = jest.fn();
    render(<LoadMoreButton onClick={onClick} />);

    fireEvent.click(screen.getByRole("button", { name: "Show more" }));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("uses a custom label", () => {
    render(<LoadMoreButton label="Show more replies" onClick={() => {}} />);

    expect(screen.getByRole("button", { name: "Show more replies" })).toBeInTheDocument();
  });

  it("is disabled and busy while loading", () => {
    const onClick = jest.fn();
    render(<LoadMoreButton isLoading onClick={onClick} />);
    const button = screen.getByRole("button", { name: "Loading..." });

    fireEvent.click(button);

    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(onClick).not.toHaveBeenCalled();
  });

  it("announces the failure and offers a retry", () => {
    const onClick = jest.fn();
    render(<LoadMoreButton error={new Error("failed")} onClick={onClick} />);

    expect(screen.getByRole("alert")).toHaveTextContent("Could not load more items.");
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
