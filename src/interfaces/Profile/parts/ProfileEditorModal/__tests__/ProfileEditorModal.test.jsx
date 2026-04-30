import { fireEvent, render, screen } from "@testing-library/react";

import { I18nProvider } from "../../../../../shared/contexts/I18nContext";
import ProfileEditorModal from "../ProfileEditorModal";

jest.mock("../../../../../components/modals/MediaCropModal", () => ({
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
  displayName: "Redacción 24/7",
  handle: "@tu_redaccion",
  bio: "Bio original",
  location: "Madrid",
  website: "https://noticias.local",
  email: "hola@noticias.local",
  avatarUrl: "https://cdn/avatar.jpg",
  avatarColor: "#2563eb",
  coverImage: "https://cdn/cover.jpg",
  highlights: ["Premio local"],
  tags: ["Tecnología"],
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

  it("renderiza valores iniciales", () => {
    renderModal();

    expect(screen.getByLabelText("Nombre")).toHaveValue("Redacción 24/7");
    expect(screen.getByLabelText("Biografía")).toHaveValue("Bio original");
    expect(screen.getByLabelText("Ubicación")).toHaveValue("Madrid");
    expect(screen.getByLabelText("Sitio web")).toHaveValue("https://noticias.local");
    expect(screen.getByLabelText("Correo")).toHaveValue("hola@noticias.local");
    expect(screen.getByDisplayValue("Premio local")).toBeInTheDocument();
    expect(screen.getByText("Tecnología")).toBeInTheDocument();
  });

  it("permite editar campos y guarda datos saneados", () => {
    const { onRequestClose, onSave } = renderModal();

    fireEvent.change(screen.getByLabelText("Nombre"), {
      target: { value: "Redacción actualizada" },
    });
    fireEvent.change(screen.getByLabelText("Biografía"), {
      target: { value: "Nueva bio" },
    });
    fireEvent.change(screen.getByDisplayValue("Premio local"), {
      target: { value: "  Premio actualizado  " },
    });
    fireEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));

    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        displayName: "Redacción actualizada",
        bio: "Nueva bio",
        highlights: ["Premio actualizado"],
        tags: ["Tecnología"],
      })
    );
    expect(onRequestClose).toHaveBeenCalledTimes(1);
  });

  it("cancelar cierra sin guardar", () => {
    const { onRequestClose, onSave } = renderModal();

    fireEvent.change(screen.getByLabelText("Nombre"), {
      target: { value: "Cambio descartado" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));

    expect(onSave).not.toHaveBeenCalled();
    expect(onRequestClose).toHaveBeenCalledTimes(1);
  });

  it("conserva flujo de avatar con crop antes de guardar", () => {
    const { container, onSave } = renderModal();
    const fileInputs = container.querySelectorAll('input[type="file"]');
    const avatarInput = fileInputs[1];

    fireEvent.change(avatarInput, {
      target: {
        files: [new File(["avatar"], "avatar.png", { type: "image/png" })],
      },
    });
    fireEvent.click(screen.getByText("confirm crop"));
    fireEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));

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
