import { useEffect } from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { I18nProvider } from "@/i18n/I18nContext";
import AppThreeColumnScreen, {
  AppThreeColumnShellFrame,
} from "../AppThreeColumnScreen";
import { SidebarActionsProvider, useSidebarActions } from "@/components/menus/NavigationSidebar/contexts/SidebarActionsContext";

const sidebarMounts = jest.fn();
const fallbackNavigate = jest.fn();
const navigateA = jest.fn();
const navigateB = jest.fn();
const SHELL_SIDEBAR = <TestSidebar />;

function TestSidebar() {
  const actions = useSidebarActions();
  useEffect(() => {
    sidebarMounts();
  }, []);

  return (
    <nav data-testid="sidebar">
      <button onClick={() => actions?.onNavigate?.("target")}>navigate</button>
    </nav>
  );
}

function ScreenA() {
  return (
    <SidebarActionsProvider value={{ onNavigate: navigateA }}>
      <AppThreeColumnScreen
        sidebar={<TestSidebar />}
        main={<p>main A</p>}
        aside={<p>aside A</p>}
        layoutClassName="layout-a"
      />
    </SidebarActionsProvider>
  );
}

function ScreenB() {
  return (
    <SidebarActionsProvider value={{ onNavigate: navigateB }}>
      <AppThreeColumnScreen
        sidebar={<TestSidebar />}
        main={<p>main B</p>}
        aside={<p>aside B</p>}
        layoutClassName="layout-b"
      />
    </SidebarActionsProvider>
  );
}

function CustomSidebar() {
  return <nav data-testid="custom-sidebar" />;
}

function renderFrame(screenNode) {
  return (
    <I18nProvider>
      <AppThreeColumnShellFrame
        sidebar={SHELL_SIDEBAR}
        fallbackSidebarActions={{ onNavigate: fallbackNavigate }}
      >
        {screenNode}
      </AppThreeColumnShellFrame>
    </I18nProvider>
  );
}

describe("AppThreeColumnShellFrame", () => {
  beforeEach(() => {
    sidebarMounts.mockClear();
    fallbackNavigate.mockClear();
    navigateA.mockClear();
    navigateB.mockClear();
  });

  it("renders one sidebar and portals screen content into the frame", () => {
    render(renderFrame(<ScreenA />));

    expect(screen.getAllByTestId("sidebar")).toHaveLength(1);
    expect(screen.getByText("main A")).toBeTruthy();
    expect(screen.getByText("aside A")).toBeTruthy();
  });

  it("keeps the sidebar mounted and updates its route-specific actions", () => {
    const { rerender } = render(renderFrame(<ScreenA />));
    const sidebarBefore = screen.getByTestId("sidebar");

    fireEvent.click(screen.getByText("navigate"));
    expect(navigateA).toHaveBeenCalledWith("target");

    rerender(renderFrame(<ScreenB />));

    expect(screen.getByText("main B")).toBeTruthy();
    expect(screen.queryByText("main A")).toBeNull();
    expect(screen.getByTestId("sidebar")).toBe(sidebarBefore);
    expect(sidebarMounts).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByText("navigate"));
    expect(navigateB).toHaveBeenCalledWith("target");
    expect(navigateA).toHaveBeenCalledTimes(1);
  });

  it("applies the active screen frame class names", () => {
    const { container, rerender } = render(renderFrame(<ScreenA />));
    expect(container.querySelector(".layout-a")).not.toBeNull();

    rerender(renderFrame(<ScreenB />));

    expect(container.querySelector(".layout-a")).toBeNull();
    expect(container.querySelector(".layout-b")).not.toBeNull();
  });

  it("hides the shell frame when a screen provides a different sidebar", () => {
    render(
      renderFrame(
        <AppThreeColumnScreen
          sidebar={<CustomSidebar />}
          main={<p>custom main</p>}
          aside={null}
        />
      )
    );

    expect(screen.getByTestId("custom-sidebar")).toBeTruthy();
    expect(document.querySelector("[data-app-shell-frame]").style.display).toBe("none");
  });

  it("uses the fallback actions until a route screen registers its actions", () => {
    render(
      <I18nProvider>
        <AppThreeColumnShellFrame sidebar={SHELL_SIDEBAR} fallbackSidebarActions={{ onNavigate: fallbackNavigate }}>
          <AppThreeColumnScreen
            sidebar={<TestSidebar />}
            main={<p>content</p>}
            aside={null}
          />
        </AppThreeColumnShellFrame>
      </I18nProvider>
    );

    fireEvent.click(screen.getByText("navigate"));

    expect(fallbackNavigate).toHaveBeenCalledWith("target");
  });
});
