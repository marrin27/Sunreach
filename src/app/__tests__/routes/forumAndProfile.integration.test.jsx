/**
 * @file Utilidad de enrutado y contratos de rutas: forumAndProfile.integration.test.
 */
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import AppProviders from "../../AppProviders";
import AppRouter from "../../AppRouter";

function renderApp(initialEntries = ["/home"]) {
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

class IntersectionObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}

beforeAll(() => {
  global.ResizeObserver = ResizeObserverMock;
  global.IntersectionObserver = IntersectionObserverMock;
});

describe("forum and profile integration", () => {
  beforeEach(() => {
    window.localStorage.setItem("token", "test-token");
  });

  afterEach(() => {
    window.localStorage.clear();
  });

  it("abre el forum detail desde la lista de foros", async () => {
    renderApp(["/forums/tabs/my-forums"]);

    await userEvent.click(screen.getByRole("heading", { name: "Alertas urbanas en tiempo real" }));

    expect(await screen.findByLabelText("Volver a foros")).toBeInTheDocument();
    expect(screen.getByRole("tablist", { name: "Secciones del foro" })).toBeInTheDocument();
  });

  it("marca Perfil en el sidebar y oculta la flecha al abrir mi perfil desde el menú", async () => {
    renderApp(["/home"]);

    await userEvent.click(screen.getByRole("button", { name: "Perfil" }));

    expect(await screen.findByLabelText(/Perfil de/)).toBeInTheDocument();
    expect(screen.queryByLabelText("Volver a la vista anterior")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Perfil" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("button", { name: "Inicio" })).not.toHaveAttribute("aria-current", "page");
  });

  it("mantiene la sección previa activa también en perfiles ajenos", async () => {
    renderApp([
      {
        pathname: "/@BilbaoVigilante",
        state: {
          returnTo: "/home",
          nonMediaReturnTo: "/home",
          sidebarSection: "Inicio",
        },
      },
    ]);

    expect(await screen.findByLabelText(/Perfil de/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Inicio" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("button", { name: "Perfil" })).not.toHaveAttribute("aria-current", "page");
  });
});
