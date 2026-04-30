import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import { FeedbackProvider } from "../../../shared/contexts/FeedbackContext";
import { I18nProvider } from "../../../shared/contexts/I18nContext";
import NewsComposerModal from "./NewsComposerModal";

jest.mock("../../../shared/utils/mediaValidation", () => ({
  getMediaValidationMessage: jest.fn(() => "Archivo no valido"),
  validateMediaFile: jest.fn(async () => ({
    isValid: true,
    aspectRatio: "1 / 1",
    objectFit: "cover",
  })),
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
        <NewsComposerModal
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

describe("NewsComposerModal media", () => {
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

  it("adjunta media y publica el payload con el archivo", async () => {
    const { container, onClose, onPublish } = renderComposer();
    const fileInput = container.querySelector('input[type="file"]');

    fireEvent.change(screen.getByPlaceholderText(/pasando/i), {
      target: { value: "Noticia con imagen" },
    });
    fireEvent.change(fileInput, {
      target: {
        files: [new File(["imagen"], "foto.png", { type: "image/png" })],
      },
    });

    await screen.findByAltText("foto.png");
    fireEvent.click(screen.getByRole("button", { name: "Publicar" }));

    await waitFor(() => {
      expect(onPublish).toHaveBeenCalledWith(
        expect.objectContaining({
          text: "Noticia con imagen",
          media: [
            expect.objectContaining({
              name: "foto.png",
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

  it("elimina media adjunta y limpia su object URL", async () => {
    const { container } = renderComposer();
    const fileInput = container.querySelector('input[type="file"]');

    fireEvent.change(fileInput, {
      target: {
        files: [new File(["imagen"], "foto.png", { type: "image/png" })],
      },
    });

    await screen.findByAltText("foto.png");
    fireEvent.click(screen.getByLabelText(/Quitar archivo/i));

    expect(screen.queryByAltText("foto.png")).not.toBeInTheDocument();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:composer-media");
  });
});
