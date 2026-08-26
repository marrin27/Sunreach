import { fireEvent, render, screen } from "@testing-library/react";

import { I18nProvider } from "@/i18n/I18nContext";
import ProfileEditorModal from "../ProfileEditorModal";

jest.mock("@/components/modals/MediaCropModal", () => ({
  MediaCropModal: function MockMediaCropModal({ name, onConfirm, onClose }) {
    return (
      <div role="dialog" aria-label="crop-modal">
        <span>{name}</span>
        <button
          type="button"
          onClick={() =>
            onConfirm({
              rect: { x: 0, y: 0, width: 1, height: 1 },
              zoom: 1.25,
            })
          }
        >
          confirm crop
        </button>
        <button type="button" onClick={onClose}>
          close crop
        </button>
      </div>
    );
  },
}));

const baseProfile = {
  id: "profile-1",
  displayName: "Newsroom 24/7",
  handle: "@tu_redaccion",
  bio: "Original bio",
  location: "Madrid",
  website: "https://news.local",
  email: "hello@news.local",
  avatarUrl: "https://cdn/avatar.jpg",
  coverImage: "https://cdn/cover.jpg",
  highlights: ["Local award"],
  tags: ["Technology"],
};

function renderModal(props = {}) {
  const onRequestClose = jest.fn();
  const onSave = jest.fn();

  const renderResult = render(
    <I18nProvider>
      <ProfileEditorModal
        isOpen
        onRequestClose={onRequestClose}
        onSave={onSave}
        profile={baseProfile}
        {...props}
      />
    </I18nProvider>
  );

  return { ...renderResult, onRequestClose, onSave };
}

describe("ProfileEditorModal", () => {
  beforeEach(() => {
    class MockFileReader {
      readAsDataURL(file) {
        this.result = `data:${file.type};base64,profile-media`;
        this.onload?.();
      }
    }

    global.FileReader = MockFileReader;
  });

  it("renders initial values", () => {
    renderModal();

    expect(screen.getByLabelText("Name")).toHaveValue("Newsroom 24/7");
    expect(screen.getByLabelText("Bio")).toHaveValue("Original bio");
    expect(screen.getByLabelText("Location")).toHaveValue("Madrid");
    expect(screen.getByLabelText("Website")).toHaveValue("https://news.local");
    expect(screen.getByLabelText("Email")).toHaveValue("hello@news.local");
    expect(screen.getByDisplayValue("Local award")).toBeInTheDocument();
    expect(screen.getByText("Technology")).toBeInTheDocument();
  });

  it("allows editing fields and saves sanitized data", () => {
    const { onRequestClose, onSave } = renderModal();

    fireEvent.change(screen.getByLabelText("Name"), {
      target: { value: "Updated newsroom" },
    });
    fireEvent.change(screen.getByLabelText("Bio"), {
      target: { value: "New bio" },
    });
    fireEvent.change(screen.getByDisplayValue("Local award"), {
      target: { value: "  Updated award  " },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        displayName: "Updated newsroom",
        bio: "New bio",
        highlights: ["Updated award"],
        tags: ["Technology"],
      })
    );
    expect(onRequestClose).toHaveBeenCalledTimes(1);
  });

  it("cancel closes without saving", () => {
    const { onRequestClose, onSave } = renderModal();

    fireEvent.change(screen.getByLabelText("Name"), {
      target: { value: "Discarded change" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

    expect(onSave).not.toHaveBeenCalled();
    expect(onRequestClose).toHaveBeenCalledTimes(1);
  });

  it("preserves avatar flow with crop before saving", () => {
    const { container, onSave } = renderModal();
    const fileInputs = container.querySelectorAll('input[type="file"]');
    const avatarInput = fileInputs[1];

    fireEvent.change(avatarInput, {
      target: {
        files: [new File(["avatar"], "avatar.png", { type: "image/png" })],
      },
    });
    fireEvent.click(screen.getByText("confirm crop"));
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        avatarUrl: "data:image/png;base64,profile-media",
        avatarCrop: {
          rect: { x: 0, y: 0, width: 1, height: 1 },
          zoom: 1.25,
        },
      })
    );
  });
});
