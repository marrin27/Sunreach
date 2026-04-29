import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import { FeedbackProvider } from "../../../shared/contexts/FeedbackContext";
import { I18nProvider } from "../../../shared/contexts/I18nContext";
import NewsComposerModal from "./NewsComposerModal";

const currentUser = {
  displayName: "Redacción 24/7",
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

function switchToPollMode() {
  fireEvent.click(screen.getByRole("button", { name: /Opin/i }));
  fireEvent.click(screen.getByRole("button", { name: /Sin formato/i }));
  fireEvent.click(screen.getByRole("option", { name: /Encuesta/i }));
}

describe("NewsComposerModal polls", () => {
  it("activa encuesta, edita opciones, añade y elimina opción", () => {
    renderComposer();

    switchToPollMode();

    const firstOption = screen.getByPlaceholderText(/Opción 1/i);
    const secondOption = screen.getByPlaceholderText(/Opción 2/i);
    fireEvent.change(firstOption, { target: { value: "Sí" } });
    fireEvent.change(secondOption, { target: { value: "No" } });
    fireEvent.click(screen.getByRole("button", { name: /Añadir opción/i }));

    expect(screen.getByPlaceholderText(/Opción 3/i)).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole("button", { name: /Eliminar opción/i })[0]);

    expect(screen.queryByPlaceholderText(/Opción 3/i)).not.toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Opción 1/i)).toHaveValue("No");
  });

  it("no permite publicar encuesta inválida al enviar el formulario", () => {
    const { container, onPublish } = renderComposer();

    fireEvent.change(screen.getByPlaceholderText(/Qué está pasando/i), {
      target: { value: "Pregunta para la comunidad" },
    });
    switchToPollMode();
    fireEvent.change(screen.getByPlaceholderText(/Opción 1/i), {
      target: { value: "Única opción" },
    });
    fireEvent.submit(container.querySelector("form"));

    expect(onPublish).not.toHaveBeenCalled();
    expect(
      screen.getByText("Rellena al menos 2 opciones para poder publicar la encuesta.")
    ).toBeInTheDocument();
  });

  it("publica payload con poll correcto", async () => {
    const { onClose, onPublish } = renderComposer();

    fireEvent.change(screen.getByPlaceholderText(/Qué está pasando/i), {
      target: { value: "¿Qué formato prefieres?" },
    });
    switchToPollMode();
    fireEvent.change(screen.getByPlaceholderText(/Opción 1/i), {
      target: { value: "Audio" },
    });
    fireEvent.change(screen.getByPlaceholderText(/Opción 2/i), {
      target: { value: "Texto" },
    });
    fireEvent.click(screen.getByLabelText(/Respuesta múltiple/i));
    fireEvent.change(screen.getByLabelText(/Duración/i), {
      target: { value: "5" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Publicar" }));

    await waitFor(() => {
      expect(onPublish).toHaveBeenCalledWith(
        expect.objectContaining({
          mode: "opinion",
          opinion: {
            type: "poll",
            poll: {
              options: ["Audio", "Texto"],
              allowsMultiple: true,
              endsAt: expect.any(String),
            },
          },
          text: "¿Qué formato prefieres?",
        })
      );
    });
    expect(onClose).toHaveBeenCalledWith({ published: true });
  });

  it("al desactivar encuesta publica opinion sin poll", async () => {
    const { onPublish } = renderComposer();

    fireEvent.change(screen.getByPlaceholderText(/Qué está pasando/i), {
      target: { value: "Opinión sin encuesta" },
    });
    switchToPollMode();
    fireEvent.change(screen.getByPlaceholderText(/Opción 1/i), {
      target: { value: "A" },
    });
    fireEvent.change(screen.getByPlaceholderText(/Opción 2/i), {
      target: { value: "B" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Encuesta/i }));
    fireEvent.click(screen.getByRole("option", { name: /Sin formato/i }));
    fireEvent.click(screen.getByRole("button", { name: "Publicar" }));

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

