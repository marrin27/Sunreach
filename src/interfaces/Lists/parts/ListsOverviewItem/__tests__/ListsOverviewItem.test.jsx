import { render, screen } from "@testing-library/react";
import { I18nProvider } from "@/i18n/I18nContext";
import ListsOverviewItem from "../ListsOverviewItem";

describe("ListsOverviewItem handle display", () => {
  it.each([
    ["writer", "@writer"],
    ["@writer", "@writer"],
    ["@@writer", "@writer"],
  ])("renders handle %s with exactly one leading @", (handle, expected) => {
    render(
      <I18nProvider>
        <ListsOverviewItem
          list={{
            id: "list-1",
            name: "Saved list",
            createdBy: { displayName: "List owner", isCurrentUser: false },
            visibility: "public",
            news: [{ id: "post-1", displayName: "Writer", handle, text: "Post text" }],
          }}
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

    expect(screen.getByText(expected)).toBeInTheDocument();
  });
});
