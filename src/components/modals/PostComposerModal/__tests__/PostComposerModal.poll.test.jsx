import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import { FeedbackProvider } from "@/components/feedback/contexts/FeedbackContext";
import { I18nProvider } from "@/i18n/I18nContext";
import PostComposerModal from "../PostComposerModal";

const currentUser = {
  displayName: "Newsroom 24/7",
  handle: "@tu_redaccion",
  initials: "TU",
};

function renderComposer(props = {}) {
  const onClose = jest.fn();
  const onPublish = jest.fn(async () => true);

  const renderResult = render(
    <I18nProvider>
      <FeedbackProvider>
        <PostComposerModal
          isOpen
          currentUser={currentUser}
          onClose={onClose}
          onPublish={onPublish}
          {...props}
        />
      </FeedbackProvider>
    </I18nProvider>
  );

  return { ...renderResult, onClose, onPublish };
}

function switchToPollMode() {
  fireEvent.click(screen.getByRole("button", { name: /Opin/i }));
  fireEvent.click(screen.getByRole("button", { name: /No format/i }));
  fireEvent.click(screen.getByRole("option", { name: /Poll/i }));
}

describe("PostComposerModal polls", () => {
  it("activates poll, edits options, adds and removes option", () => {
    renderComposer();

    switchToPollMode();

    const firstOption = screen.getByPlaceholderText(/Option 1/i);
    const secondOption = screen.getByPlaceholderText(/Option 2/i);
    fireEvent.change(firstOption, { target: { value: "Yes" } });
    fireEvent.change(secondOption, { target: { value: "No" } });
    fireEvent.click(screen.getByRole("button", { name: /Add option/i }));

    expect(screen.getByPlaceholderText(/Option 3/i)).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole("button", { name: /Delete option/i })[0]);

    expect(screen.queryByPlaceholderText(/Option 3/i)).not.toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Option 1/i)).toHaveValue("No");
  });

  it("does not allow publishing invalid poll on form submit", () => {
    const { container, onPublish } = renderComposer();

    fireEvent.change(screen.getByPlaceholderText(/What's happening/i), {
      target: { value: "Question for the community" },
    });
    switchToPollMode();
    fireEvent.change(screen.getByPlaceholderText(/Option 1/i), {
      target: { value: "Only option" },
    });
    fireEvent.submit(container.querySelector("form"));

    expect(onPublish).not.toHaveBeenCalled();
    expect(
      screen.getByText("Fill in at least 2 options before publishing the poll.")
    ).toBeInTheDocument();
  });

  it("publishes payload with correct poll", async () => {
    const { onClose, onPublish } = renderComposer();

    fireEvent.change(screen.getByPlaceholderText(/What's happening/i), {
      target: { value: "What format do you prefer?" },
    });
    switchToPollMode();
    fireEvent.change(screen.getByPlaceholderText(/Option 1/i), {
      target: { value: "Audio" },
    });
    fireEvent.change(screen.getByPlaceholderText(/Option 2/i), {
      target: { value: "Text" },
    });
    fireEvent.click(screen.getByLabelText(/Multiple choice/i));
    fireEvent.change(screen.getByLabelText(/Duration/i), {
      target: { value: "5" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Publish" }));

    await waitFor(() => {
      expect(onPublish).toHaveBeenCalledWith(
        expect.objectContaining({
          mode: "opinion",
          opinion: {
            type: "poll",
            poll: {
              options: ["Audio", "Text"],
              allowsMultiple: true,
              endsAt: expect.any(String),
            },
          },
          text: "What format do you prefer?",
        })
      );
    });
    expect(onClose).toHaveBeenCalledWith({ published: true });
  });

  it("when deactivating poll publishes opinion without poll", async () => {
    const { onPublish } = renderComposer();

    fireEvent.change(screen.getByPlaceholderText(/What's happening/i), {
      target: { value: "Opinion without poll" },
    });
    switchToPollMode();
    fireEvent.change(screen.getByPlaceholderText(/Option 1/i), {
      target: { value: "A" },
    });
    fireEvent.change(screen.getByPlaceholderText(/Option 2/i), {
      target: { value: "B" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Poll/i }));
    fireEvent.click(screen.getByRole("option", { name: /No format/i }));
    fireEvent.click(screen.getByRole("button", { name: "Publish" }));

    await waitFor(() => {
      expect(onPublish).toHaveBeenCalledWith(
        expect.objectContaining({
          mode: "opinion",
          opinion: {
            type: "default",
            poll: null,
          },
        })
      );
    });
  });
});

