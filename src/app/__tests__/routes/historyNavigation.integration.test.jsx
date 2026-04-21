/**
 * @file Utilidad de enrutado y contratos de rutas: historyNavigation.integration.test.
 */
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import AppProviders from "../../AppProviders";
import AppRouter from "../../AppRouter";

function renderApp(initialEntries = ["/history"]) {
  window.localStorage.setItem("token", "test-token");
  return render(
    <AppProviders>
      <MemoryRouter initialEntries={initialEntries}>
        <AppRouter />
      </MemoryRouter>
    </AppProviders>
  );
}

class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}

beforeAll(() => {
  global.ResizeObserver = ResizeObserverMock;
});

describe("history navigation integration", () => {
  beforeEach(() => {
    window.localStorage.setItem("token", "test-token");
  });

  afterEach(() => {
    window.localStorage.clear();
  });

  it("permite salir de Historial hacia Inicio desde el sidebar", async () => {
    renderApp(["/history"]);

    expect(screen.getByLabelText("Actividad reciente")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Inicio" }));

    expect(await screen.findByLabelText("Noticias más recientes")).toBeInTheDocument();
  });
});
