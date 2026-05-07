import { render, screen, fireEvent } from "@testing-library/react";

import { AppShellProvider } from "@/application/appRouter/shell/context/AppShellContext";
import { ExploreSearchProvider } from "@/interfaces/Explore/SearchResults/context/ExploreSearchContext";
import { FeedInteractionProvider } from "@/components/feeds/behavior/context/FeedInteractionContext";
import { I18nProvider } from "../../../../contexts/I18nContext";
import { ViewStateScopeProvider } from "@/application/state/context/ViewStateScopeContext";
import SearchResultsView from "../SearchResults.page";

let mockSearchDataset = null;

jest.mock("../feature-data/searchResults.selectors", () => {
  const actual = jest.requireActual("../feature-data/searchResults.selectors");

  return {
    ...actual,
    buildSearchResultDataset: () => mockSearchDataset ?? actual.buildSearchResultDataset(),
  };
});

jest.mock("../../../../layout/AppThreeColumnScreen", () => ({
  __esModule: true,
  default: function MockAppThreeColumnScreen({ sidebar, main, aside }) {
    return (
      <div>
        <aside>{sidebar}</aside>
        <main>{main}</main>
        <section>{aside}</section>
      </div>
    );
  },
}));

jest.mock("../../../../components/menus/NavigationSidebar", () => ({
  NavigationSidebar: function MockNavigationSidebar() {
    return <nav aria-label="mock-sidebar" />;
  },
}));

jest.mock("../../../../components/aside/FeaturedSourcesPanel", () => ({
  __esModule: true,
  default: function MockFeaturedSourcesPanel({ items, onItemClick }) {
    return (
      <div>
        <span data-testid="featured-sources-count">{items.length}</span>
        <button type="button" onClick={() => onItemClick?.(items[0])}>
          open source
        </button>
      </div>
    );
  },
}));

jest.mock("../../../../components/uiUtils/ExploreSearchBar", () => ({
  __esModule: true,
  default: function MockExploreSearchBar({ value, onSubmit }) {
    return (
      <form onSubmit={onSubmit}>
        <input aria-label="search-value" readOnly value={value} />
        <button type="submit">submit search</button>
      </form>
    );
  },
}));

jest.mock("../../../../components/feeds", () => ({
  NewsDetailPanel: function MockNewsDetailPanel({ news, onBack }) {
    return (
      <article>
        <span>detail:{news.id}</span>
        <button type="button" onClick={onBack}>
          close detail
        </button>
      </article>
    );
  },
}));

jest.mock("../parts/PeopleResultsList/PeopleResultsList", () => ({
  __esModule: true,
  default: function MockPeopleResultsList({ people }) {
    return <div data-testid="people-results-count">{people.length}</div>;
  },
}));

jest.mock("../parts/SearchResultsHeader/SearchResultsHeader", () => ({
  __esModule: true,
  default: function MockSearchResultsHeader({ submittedQuery, activeTab }) {
    return (
      <header>
        <span data-testid="submitted-query">{submittedQuery}</span>
        <span data-testid="active-tab">{activeTab}</span>
      </header>
    );
  },
}));

jest.mock("../parts/NewsResultsList/NewsResultsList", () => ({
  __esModule: true,
  default: function MockNewsResultsList({ news, feedBehaviorContract }) {
    const firstNews = news[0];

    return (
      <div>
        <span data-testid="news-results-count">{news.length}</span>
        <button type="button" onClick={() => feedBehaviorContract.onOpenDetail(firstNews)}>
          open first result
        </button>
        <button
          type="button"
          onClick={() =>
            feedBehaviorContract.onOpenMedia(firstNews, {
              id: "search-media-1",
              type: "photo",
            })
          }
        >
          open first media
        </button>
      </div>
    );
  },
}));

function renderSearchResults({
  activeTab = "top",
  submittedQuery = "clima urbano",
  openFeedDetail = jest.fn(() => ({ opened: true })),
} = {}) {
  const appShellValue = {
    onNavigateSection: jest.fn(),
    onLogout: jest.fn(),
    onRequestAddNews: jest.fn(),
    onOpenProfile: jest.fn(),
  };
  const searchContextValue = {
    searchValue: submittedQuery,
    submittedQuery,
    activeTab,
    onSearchValueChange: jest.fn(),
    onSubmitSearch: jest.fn(),
    onTabChange: jest.fn(),
    onBack: jest.fn(),
  };

  render(
    <I18nProvider>
      <AppShellProvider value={appShellValue}>
        <FeedInteractionProvider openFeedDetail={openFeedDetail}>
          <ViewStateScopeProvider
            value={{
              initialSearchQuery: submittedQuery,
              onRememberState: jest.fn(),
            }}
          >
            <ExploreSearchProvider value={searchContextValue}>
              <SearchResultsView />
            </ExploreSearchProvider>
          </ViewStateScopeProvider>
        </FeedInteractionProvider>
      </AppShellProvider>
    </I18nProvider>
  );

  return { openFeedDetail, appShellValue, searchContextValue };
}

describe("SearchResultsView", () => {
  beforeEach(() => {
    mockSearchDataset = null;
    jest.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
      callback();
      return 0;
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("renderiza resultados para la query activa", () => {
    renderSearchResults({ submittedQuery: "clima urbano" });

    expect(screen.getByTestId("submitted-query")).toHaveTextContent("clima urbano");
    expect(Number(screen.getByTestId("people-results-count").textContent)).toBeGreaterThan(0);
    expect(Number(screen.getByTestId("news-results-count").textContent)).toBeGreaterThan(0);
  });

  it("usa SearchResultsFeedAdapter para card-click y conserva originPath", () => {
    const { openFeedDetail } = renderSearchResults({ submittedQuery: "clima urbano" });

    fireEvent.click(screen.getByText("open first result"));

    expect(openFeedDetail).toHaveBeenCalledWith({
      entityType: "news",
      entity: expect.objectContaining({ id: expect.any(String) }),
      options: {
        originPath: expect.stringContaining("/explore/search?q="),
      },
    });
  });

  it("usa SearchResultsFeedAdapter para media-click y conserva mediaId", () => {
    const { openFeedDetail } = renderSearchResults({ submittedQuery: "clima urbano" });

    fireEvent.click(screen.getByText("open first media"));

    expect(openFeedDetail).toHaveBeenCalledWith({
      entityType: "news",
      entity: expect.objectContaining({ id: expect.any(String) }),
      options: {
        mediaId: "search-media-1",
        mediaType: "photo",
        originPath: expect.stringContaining("/explore/search?q="),
      },
    });
  });

  it("mantiene el empty state cuando no hay secciones activas", () => {
    mockSearchDataset = {
      top: { people: [], news: [] },
      recent: { people: [], news: [] },
      people: { people: [], news: [] },
    };

    renderSearchResults();

    expect(screen.getByText("No hay resultados disponibles en esta pestaña todavía.")).toBeInTheDocument();
  });
});

