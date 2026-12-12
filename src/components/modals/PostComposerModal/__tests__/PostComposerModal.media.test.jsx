import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import { FeedbackProvider } from "@/components/feedback/contexts/FeedbackContext";
import { I18nProvider } from "@/i18n/I18nContext";
import PostComposerModal from "../PostComposerModal";

jest.mock("@/utils/mediaValidation", () => ({
  getMediaValidationMessage: jest.fn(() => "Archivo no valido"),
  validateMediaFile: jest.fn(async () => ({
    isValid: true,
    aspectRatio: "1 / 1",
    objectFit: "cover",
  })),
}));

jest.mock("@/features/media/repositories", () => ({
  uploadMediaFile: jest.fn(async () => null),
}));

const currentUser = {
  displayName: "Redaccion 24/7",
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

describe("PostComposerModal media", () => {
  beforeEach(() => {
    if (!URL.createObjectURL) {
      Object.defineProperty(URL, "createObjectURL", {
        configurable: true,
        writable: true,
        value: jest.fn(),
      });
    }
    if (!URL.revokeObjectURL) {
      Object.defineProperty(URL, "revokeObjectURL", {
        configurable: true,
        writable: true,
        value: jest.fn(),
      });
    }
    jest.spyOn(URL, "createObjectURL").mockReturnValue("blob:composer-media");
    jest.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("attaches media and publishes the payload with the file", async () => {
    const { container, onClose, onPublish } = renderComposer();
    const fileInput = container.querySelector('input[type="file"]');

    fireEvent.change(screen.getByPlaceholderText(/what's happening/i), {
      target: { value: "Noticia con imagen" },
    });
    fireEvent.change(fileInput, {
      target: {
        files: [new File(["imagen"], "photo.png", { type: "image/png" })],
      },
    });

    await screen.findByAltText("photo.png");
    fireEvent.click(screen.getByRole("button", { name: /publish/i }));

    await waitFor(() => {
      expect(onPublish).toHaveBeenCalledWith(
        expect.objectContaining({
          text: "Noticia con imagen",
          media: [
            expect.objectContaining({
              name: "photo.png",
              type: "image",
              previewUrl: "blob:composer-media",
              aspectRatio: "1 / 1",
              objectFit: "cover",
            }),
          ],
        })
      );
    });
    expect(onClose).toHaveBeenCalledWith({ published: true });
  });

  it("removes attached media and cleans its object URL", async () => {
    const { container } = renderComposer();
    const fileInput = container.querySelector('input[type="file"]');

    fireEvent.change(fileInput, {
      target: {
        files: [new File(["imagen"], "photo.png", { type: "image/png" })],
      },
    });

    await screen.findByAltText("photo.png");
    fireEvent.click(screen.getByLabelText(/remove file/i));

    expect(screen.queryByAltText("photo.png")).not.toBeInTheDocument();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:composer-media");
  });
});
