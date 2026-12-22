import { render, screen } from "@testing-library/react";
import { I18nProvider } from "@/i18n/I18nContext";
import ListsOverviewItem from "../ListsOverviewItem";

describe("ListsOverviewItem handle display", () => {
  const renderOverviewItem = (list) =>
    render(
      <I18nProvider>
        <ListsOverviewItem
          list={list}
          isBulkDeleteMode={false}
          isSelected={false}
          isMenuOpen={false}
          onOpenList={jest.fn()}
          onToggleSelection={jest.fn()}
          onToggleMenu={jest.fn()}
          onAddPost={jest.fn()}
          onEdit={jest.fn()}
          onDelete={jest.fn()}
          onRemoveSaved={jest.fn()}
        />
      </I18nProvider>
    );

  it("renders the API newsCount when overview news have not been loaded", () => {
    const { container } = renderOverviewItem({
      id: "counted-list",
      name: "Counted list",
      createdBy: { displayName: "List owner", isCurrentUser: false },
      visibility: "public",
      newsCount: 3,
      news: [],
    });

    expect(container.querySelector("p")?.textContent).toContain("3");
  });

  it("falls back to the loaded news array when API newsCount is unavailable", () => {
    const { container } = renderOverviewItem({
      id: "fallback-list",
      name: "Fallback list",
      createdBy: { displayName: "List owner", isCurrentUser: false },
      visibility: "public",
      news: [{ id: "post-1" }, { id: "post-2" }],
    });

    expect(container.querySelector("p")?.textContent).toContain("2");
  });

  it.each([
    ["writer", "@writer"],
    ["@writer", "@writer"],
    ["@@writer", "@writer"],
  ])("renders handle %s with exactly one leading @", (handle, expected) => {
    renderOverviewItem({
      id: "list-1",
      name: "Saved list",
      createdBy: { displayName: "List owner", isCurrentUser: false },
      visibility: "public",
      news: [{ id: "post-1", displayName: "Writer", handle, text: "Post text" }],
    });

    expect(screen.getByText(expected)).toBeInTheDocument();
  });
});
