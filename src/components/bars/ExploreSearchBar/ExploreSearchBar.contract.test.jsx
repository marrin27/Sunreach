import { fireEvent, render, screen } from "@testing-library/react";

import { I18nProvider } from "@/i18n/I18nContext";
import ExploreSearchBar from "./ExploreSearchBar";

const baseClassNames = {
  searchRow: "searchRow",
  searchRowSearchResults: "searchRowSearchResults",
  backButton: "backButton",
  filterButton: "filterButton",
  search: "search",
  searchField: "searchField",
  searchInput: "searchInput",
  searchInputCommandMode: "searchInputCommandMode",
  searchValueOverlay: "searchValueOverlay",
  searchCommandToken: "searchCommandToken",
  searchSuggestions: "searchSuggestions",
  suggestionItem: "suggestionItem",
  suggestionItemActive: "suggestionItemActive",
  suggestionAvatar: "suggestionAvatar",
  suggestionContent: "suggestionContent",
  suggestionTitle: "suggestionTitle",
  suggestionSubtitle: "suggestionSubtitle",
  suggestionMeta: "suggestionMeta",
};

const renderWithI18n = (ui) => render(<I18nProvider>{ui}</I18nProvider>);

describe("ExploreSearchBar contract", () => {
  test("renders input with received value", () => {
    renderWithI18n(
      <ExploreSearchBar
        value="economy"
        classNames={baseClassNames}
        filterAriaLabel="Open filters"
      />
    );

    expect(screen.getByRole("searchbox")).toHaveValue("economy");
  });

  test("executes submit on form submit", () => {
    const handleSubmit = jest.fn((event) => event.preventDefault());

    renderWithI18n(
      <ExploreSearchBar
        value="weather"
        onSubmit={handleSubmit}
        classNames={baseClassNames}
        filterAriaLabel="Open filters"
      />
    );

    fireEvent.submit(screen.getByRole("searchbox").closest("form"));
    expect(handleSubmit).toHaveBeenCalledTimes(1);
  });

  test("allows keyboard navigation through suggestions", () => {
    const handleKeyDown = jest.fn();

    renderWithI18n(
      <ExploreSearchBar
        mode="explore"
        value="@"
        onKeyDown={handleKeyDown}
        isFocused
        suggestions={[
          {
            id: "profile-1",
            type: "profile",
            name: "Ana Ruiz",
            handle: "@ana",
            role: "Reporter",
          },
          {
            id: "topic-1",
            type: "topic",
            icon: "fa-hashtag",
            displayLabel: "Elections",
          },
        ]}
        highlightedSuggestionIndex={1}
        classNames={baseClassNames}
        filterAriaLabel="Open filters"
      />
    );

    fireEvent.keyDown(screen.getByRole("searchbox"), { key: "ArrowDown" });

    const options = screen.getAllByRole("option");
    expect(options[1]).toHaveAttribute("aria-selected", "true");
    expect(handleKeyDown).toHaveBeenCalledTimes(1);
  });
});
