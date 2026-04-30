import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import { FeedbackProvider } from "../../../shared/contexts/FeedbackContext";
import { I18nProvider } from "../../../shared/contexts/I18nContext";
import NewsComposerModal from "./NewsComposerModal";

const currentUser = {
  displayName: "Redacción 24/7",
  handle: "@tu_redaccion",
  initials: "TU",
};

const availableForums = [
  {
    id: "foro-local",
    title: "Foro Local",
    bannerUrl: "",
  },
];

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
          availableForums={availableForums}
          {...props}
        />
      </FeedbackProvider>
    </I18nProvider>
  );

  return { ...renderResult, onClose, onPublish };
}

function addRequiredLinkAndText() {
  fireEvent.change(screen.getByPlaceholderText(/Qué está pasando/i), {
    target: { value: "Texto con destino seleccionado" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Añadir enlace" }));
  fireEvent.change(screen.getByPlaceholderText("Pega aquí el enlace..."), {
    target: { value: "https://noticias.local/contexto" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Añadir" }));
}

describe("NewsComposerModal dropdowns", () => {
  it("abre y cierra el dropdown de formato de opinión con Escape", () => {
    renderComposer();

    fireEvent.click(screen.getByRole("button", { name: /Opin/i }));
    fireEvent.click(screen.getByRole("button", { name: /Sin formato/i }));

    expect(screen.getByRole("option", { name: /Encuesta/i })).toBeInTheDocument();

    fireEvent.keyDown(document, { key: "Escape" });

    expect(screen.queryByRole("option", { name: /Encuesta/i })).not.toBeInTheDocument();
  });

  it("selecciona formato de opinión y conserva selección al publicar", async () => {
    const { onPublish } = renderComposer();

    addRequiredLinkAndText();
    fireEvent.click(screen.getByRole("button", { name: /Opin/i }));
    fireEvent.click(screen.getByRole("button", { name: /Sin formato/i }));
    fireEvent.click(screen.getByRole("option", { name: /Debate/i }));
    fireEvent.click(screen.getByRole("button", { name: "Publicar" }));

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

  it("selecciona audiencia de foro y conserva selección al publicar", async () => {
    const { onPublish } = renderComposer();

    addRequiredLinkAndText();
    fireEvent.click(screen.getByRole("button", { name: /Todas/i }));
    fireEvent.click(screen.getByRole("option", { name: /Foro Local/i }));
    fireEvent.click(screen.getByRole("button", { name: "Publicar" }));

    await waitFor(() => {
      expect(onPublish).toHaveBeenCalledWith(
        expect.objectContaining({
          forumVisibility: {
            forumIds: ["foro-local"],
            onlyInForum: true,
          },
        })
      );
    });
  });
});

