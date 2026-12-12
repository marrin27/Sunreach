import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import { FeedbackProvider } from "@/components/feedback/contexts/FeedbackContext";
import { I18nProvider } from "@/i18n/I18nContext";
import PostComposerModal from "../PostComposerModal";

const currentUser = {
  displayName: "Newsroom 24/7",
  handle: "@tu_redaccion",
  initials: "TU",
};

const availableForums = [
  {
    id: "forum-local",
    title: "Forum Local",
    bannerUrl: "",
  },
];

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
          availableForums={availableForums}
          {...props}
        />
      </FeedbackProvider>
    </I18nProvider>
  );

  return { ...renderResult, onClose, onPublish };
}

function addRequiredLinkAndText() {
  fireEvent.change(screen.getByPlaceholderText(/What's happening/i), {
    target: { value: "Text with selected destination" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Add link" }));
  fireEvent.change(screen.getByPlaceholderText("Paste link here..."), {
    target: { value: "https://noticias.local/contexto" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Add" }));
}

describe("PostComposerModal dropdowns", () => {
  it("opens and closes opinion format dropdown with Escape", () => {
    renderComposer();

    fireEvent.click(screen.getByRole("button", { name: /Opin/i }));
    fireEvent.click(screen.getByRole("button", { name: /No format/i }));

    expect(screen.getByRole("option", { name: /Poll/i })).toBeInTheDocument();

    fireEvent.keyDown(document, { key: "Escape" });

    expect(screen.queryByRole("option", { name: /Poll/i })).not.toBeInTheDocument();
  });

  it("selects opinion format and preserves selection on publish", async () => {
    const { onPublish } = renderComposer();

    addRequiredLinkAndText();
    fireEvent.click(screen.getByRole("button", { name: /Opin/i }));
    fireEvent.click(screen.getByRole("button", { name: /No format/i }));
    fireEvent.click(screen.getByRole("option", { name: /Debate/i }));
    fireEvent.click(screen.getByRole("button", { name: "Publish" }));

    await waitFor(() => {
      expect(onPublish).toHaveBeenCalledWith(
        expect.objectContaining({
          mode: "opinion",
          opinion: {
            type: "debate",
            poll: null,
          },
        })
      );
    });
  });

  it("selects forum audience and preserves selection on publish", async () => {
    const { onPublish } = renderComposer();

    addRequiredLinkAndText();
    fireEvent.click(screen.getByRole("button", { name: /All/i }));
    fireEvent.click(screen.getByRole("option", { name: /Forum Local/i }));
    fireEvent.click(screen.getByRole("button", { name: "Publish" }));

    await waitFor(() => {
      expect(onPublish).toHaveBeenCalledWith(
        expect.objectContaining({
          forumVisibility: {
            forumIds: ["forum-local"],
            onlyInForum: true,
          },
        })
      );
    });
  });
});

