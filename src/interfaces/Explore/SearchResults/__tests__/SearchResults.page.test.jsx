import { render, screen, fireEvent } from "@testing-library/react";

import { AppShellProvider } from "@/application/appShell/context/AppShellContext";
import { ExploreSearchProvider } from "@/interfaces/Explore/SearchResults/context/ExploreSearchContext";
import { PostInteractionProvider } from "@/components/posts/contexts";
import { I18nProvider } from "@/i18n/I18nContext";
import { ViewStateScopeProvider } from "@/application/state/context/ViewStateScopeContext";
import SearchResultsView from "../SearchResults.page";

jest.mock("@/features/search/repositories/search.repository", () => ({
  ...jest.requireActual("@/features/search/repositories/search.repository"),
  listSearchPeopleResults: jest.fn(() => Promise.resolve([])),
  listSearchNewsResults: jest.fn(() => Promise.resolve([])),
  listSearchPeoplePage: jest.fn(() => Promise.resolve({ items: [], nextCursor: null, hasMore: false })),
  listSearchNewsPage: jest.fn(() => Promise.resolve({ items: [], nextCursor: null, hasMore: false })),
}));

jest.mock("@/features/user", () => ({
  useFeaturedSources: () => ({
    featuredSources: [
      { id: "source-1", handle: "source-one", displayName: "Source One" },
      { id: "source-2", handle: "source-two", displayName: "Source Two" },
      { id: "source-3", handle: "source-three", displayName: "Source Three" },
    ],
    error: false,
  }),
}));

let mockSearchDataset = {
  top: { people: [], news: [] },
  recent: { people: [], news: [] },
  people: { people: [], news: [] },
};

jest.mock("../feature-data/searchResults.selectors", () => {
  const actual = jest.requireActual("../feature-data/searchResults.selectors");

  return {
    ...actual,
    buildSearchResultDataset: () => mockSearchDataset,
  };
});

jest.mock("@/layout/AppThreeColumnScreen", () => ({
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

jest.mock("@/components/menus/NavigationSidebar", () => ({
  NavigationSidebar: function MockNavigationSidebar() {
    return <nav aria-label="mock-sidebar" />;
  },
}));

jest.mock("@/components/aside/FeaturedSourcesPanel", () => ({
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

jest.mock("@/components/bars/ExploreSearchBar", () => ({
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

jest.mock("@/components/posts", () => ({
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
  default: function MockNewsResultsList({ news, postBehaviorContract }) {
    const firstNews = news[0];

    return (
      <div>
        <span data-testid="news-results-count">{news.length}</span>
        <button type="button" onClick={() => postBehaviorContract.onOpenDetail(firstNews)}>
          open first result
        </button>
        <button
          type="button"
          onClick={() =>
            postBehaviorContract.onOpenMedia(firstNews, {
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
  submittedQuery = "urban climate",
  openPostDetail = jest.fn(() => ({ opened: true })),
} = {}) {
  const appShellValue = {
    onNavigateSection: jest.fn(),
    onLogout: jest.fn(),
    onRequestAddPost: jest.fn(),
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

  mockSearchDataset = {
    top: {
      people: [{ id: "person-1", displayName: "Test Person" }],
      news: [{ id: "news-1", displayName: "Test News" }],
    },
    recent: {
      people: [],
      news: [{ id: "news-2", displayName: "Recent News" }],
    },
    people: {
      people: [{ id: "person-2", displayName: "Another Person" }],
      news: [],
    },
  };

  render(
    <I18nProvider>
      <AppShellProvider value={appShellValue}>
        <PostInteractionProvider openPostDetail={openPostDetail}>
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
        </PostInteractionProvider>
      </AppShellProvider>
    </I18nProvider>
  );

  return { openPostDetail, appShellValue, searchContextValue };
}

describe("SearchResultsView", () => {
  beforeEach(() => {
    mockSearchDataset = {
      top: { people: [], news: [] },
      recent: { people: [], news: [] },
      people: { people: [], news: [] },
    };
    jest.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
      callback();
      return 0;
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("renders results for the active query", () => {
    renderSearchResults({ submittedQuery: "urban climate" });

    expect(screen.getByTestId("submitted-query")).toHaveTextContent("urban climate");
    expect(Number(screen.getByTestId("people-results-count").textContent)).toBeGreaterThan(0);
    expect(Number(screen.getByTestId("news-results-count").textContent)).toBeGreaterThan(0);
    expect(screen.getByTestId("featured-sources-count")).toHaveTextContent("3");
  });

  it("uses SearchResultsPostAdapter for card-click and preserves originPath", () => {
    const { openPostDetail } = renderSearchResults({ submittedQuery: "urban climate" });

    fireEvent.click(screen.getByText("open first result"));

    expect(openPostDetail).toHaveBeenCalledWith({
      entityType: "news",
      entity: expect.objectContaining({ id: expect.any(String) }),
      options: {
        originPath: expect.stringContaining("/explore/search?q="),
      },
    });
  });

  it("uses SearchResultsPostAdapter for media-click and preserves mediaId", () => {
    const { openPostDetail } = renderSearchResults({ submittedQuery: "urban climate" });

    fireEvent.click(screen.getByText("open first media"));

    expect(openPostDetail).toHaveBeenCalledWith({
      entityType: "news",
      entity: expect.objectContaining({ id: expect.any(String) }),
      options: {
        mediaId: "search-media-1",
        mediaType: "photo",
        originPath: expect.stringContaining("/explore/search?q="),
      },
    });
  });
});
