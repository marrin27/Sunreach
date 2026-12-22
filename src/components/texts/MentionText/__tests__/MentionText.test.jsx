import { fireEvent, render, screen } from "@testing-library/react";
import MentionText, { splitMentions } from "..";

describe("splitMentions", () => {
  it("splits plain text and mentions in order", () => {
    expect(splitMentions("@Ana thanks, and you @Luis_2!")).toEqual([
      { type: "mention", value: "@Ana" },
      { type: "text", value: " thanks, and you " },
      { type: "mention", value: "@Luis_2" },
      { type: "text", value: "!" },
    ]);
  });

  it("ignores e-mail addresses and a lone at sign", () => {
    expect(splitMentions("write to ana@example.com or @ later")).toEqual([
      { type: "text", value: "write to ana@example.com or @ later" },
    ]);
  });

  it("returns no segments for empty input", () => {
    expect(splitMentions(null)).toEqual([]);
  });
});

describe("MentionText", () => {
  it("renders a non-clickable mention when there is no profile action", () => {
    render(
      <p>
        <MentionText text="Hello @Monitorarcade, welcome" />
      </p>
    );

    const mention = screen.getByText("@Monitorarcade");
    expect(mention.tagName).toBe("SPAN");
    expect(screen.getByText(/Hello/)).toBeTruthy();
  });

  it("opens the mentioned profile on click without triggering parent handlers", () => {
    const onOpenProfile = jest.fn();
    const onParentClick = jest.fn();
    render(
      <div onClick={onParentClick}>
        <MentionText text="Thanks @Monitorarcade" onOpenProfile={onOpenProfile} />
      </div>
    );

    fireEvent.click(screen.getByRole("button", { name: /@Monitorarcade/ }));

    expect(onOpenProfile).toHaveBeenCalledWith({ handle: "@Monitorarcade" });
    expect(onParentClick).not.toHaveBeenCalled();
  });
});
