import { fireEvent, render, screen } from "@testing-library/react";

import { I18nProvider } from "../../../shared/contexts/I18nContext";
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
  test("renderiza el input con el valor recibido", () => {
    renderWithI18n(
      <ExploreSearchBar
        value="economía"
        classNames={baseClassNames}
        filterAriaLabel="Abrir filtros"
      />
    );

    expect(screen.getByRole("searchbox")).toHaveValue("economía");
  });

  test("ejecuta submit al enviar el formulario", () => {
    const handleSubmit = jest.fn((event) => event.preventDefault());

    renderWithI18n(
      <ExploreSearchBar
        value="clima"
        onSubmit={handleSubmit}
        classNames={baseClassNames}
        filterAriaLabel="Abrir filtros"
      />
    );

    fireEvent.submit(screen.getByRole("searchbox").closest("form"));
    expect(handleSubmit).toHaveBeenCalledTimes(1);
  });

  test("permite navegación por sugerencias con teclado", () => {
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
            role: "Reportera",
          },
          {
            id: "topic-1",
            type: "topic",
            icon: "fa-hashtag",
            displayLabel: "Elecciones",
          },
        ]}
        highlightedSuggestionIndex={1}
        classNames={baseClassNames}
        filterAriaLabel="Abrir filtros"
      />
    );

    fireEvent.keyDown(screen.getByRole("searchbox"), { key: "ArrowDown" });

    const options = screen.getAllByRole("option");
    expect(options[1]).toHaveAttribute("aria-selected", "true");
    expect(handleKeyDown).toHaveBeenCalledTimes(1);
  });
});
