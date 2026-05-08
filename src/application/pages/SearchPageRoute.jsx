/**
 * @file Application route for SearchPage.
 */
import { useEffect, useMemo, useState } from "react";
import SearchResultsView from "@/interfaces/Explore/SearchResults";
import { ExploreSearchProvider } from "@/interfaces/Explore/SearchResults/context/ExploreSearchContext";
import DynamicScopedPageRoute from "@/application/state/createDynamicScopedPageRoute";
import usePageMemory from "@/application/state/usePageMemory";
import { EXPLORE_PATH, FORUMS_PATH } from "@/application/navigation/paths";
import {
  buildForumsSearchPath,
  buildSearchResultsPath,
} from "@/application/navigation/viewPaths";
import { parseRouteTextToken } from "@/application/navigation/textTokens";

/**
 * Decodes the `q` query parameter used by search routes.
 *
 * Search values are route-text tokens rather than raw display text, so this
 * helper centralizes the decoding contract before the value reaches UI state.
 *
 * @param {string} [searchParams=""] - Query string with or without a leading `?`.
 * @returns {string} Decoded search query or an empty string.
 */
function normalizeSearchRouteValue(searchParams = "") {
  const params = new URLSearchParams(searchParams);
  const queryParamValue = params.get("q");
  if (queryParamValue && queryParamValue.trim()) {
    return parseRouteTextToken(queryParamValue);
  }

  return "";
}

/**
 * Resolves the active search tab from the route query.
 *
 * @param {string} [searchParams=""] - Query string with the optional `tab` value.
 * @returns {"top"|"recent"|"people"} Canonical search tab id.
 */
function normalizeSearchTab(searchParams = "") {
  const params = new URLSearchParams(searchParams);
  const tab = String(params.get("tab") ?? "").trim().toLowerCase();

  if (tab === "top" || tab === "recent" || tab === "people") {
    return tab;
  }

  return "top";
}

/**
 * Hydrates a search route into the shared Explore search context.
 *
 * @param {Object} [props={}] - Route props.
 * @param {"explore"|"forums"} [props.scope="explore"] - Search surface that owns the results.
 * @param {string} [props.pathname] - Current route pathname.
 * @param {string} [props.search=""] - Current query string.
 * @param {Function} [props.onNavigatePath] - Navigation callback used by route consumers.
 * @returns {import("react").ReactElement} Search route view.
 */
export function SearchPageRouteView({
  scope = "explore",
  pathname = buildSearchResultsPath(),
  search = "",
  onNavigatePath,
} = {}) {
  const decodedSearchId = normalizeSearchRouteValue(search);
  const normalizedSearchId = decodedSearchId || "resultados";
  const activeTab = normalizeSearchTab(search);
  const isForumsScope = scope === "forums";
  const buildSearchPath = isForumsScope ? buildForumsSearchPath : buildSearchResultsPath;
  const exitPath = isForumsScope ? FORUMS_PATH : EXPLORE_PATH;
  const pageKey = `${scope}:search:${normalizedSearchId}`;
  const { memory } = usePageMemory(pageKey, {});
  const [searchValue, setSearchValue] = useState(memory.initialSearchQuery ?? decodedSearchId);
  const submittedQuery = decodedSearchId;

  useEffect(() => {
    setSearchValue(decodedSearchId);
  }, [decodedSearchId]);

  const routeKey = useMemo(
    () => `${pageKey}:${search ?? ""}`,
    [search, pageKey]
  );

  const handleSubmitSearch = () => {
    const normalizedQuery = String(searchValue ?? "").trim();
    if (!normalizedQuery) {
      onNavigatePath?.(exitPath);
      return;
    }

    const existingParams = new URLSearchParams(search ?? "");
    existingParams.delete("q");
    existingParams.set("tab", activeTab);
    const targetPath = buildSearchPath(normalizedQuery, {
      queryParams: Object.fromEntries(existingParams.entries()),
    });
    onNavigatePath?.(targetPath);
  };

  const handleBack = () => {
    onNavigatePath?.(exitPath);
  };

  const handleTabChange = (nextTab) => {
    const normalizedTab = String(nextTab ?? "").trim().toLowerCase();
    if (!normalizedTab || normalizedTab === activeTab) return;

    const existingParams = new URLSearchParams(search ?? "");
    existingParams.set("tab", normalizedTab);
    const queryText = existingParams.toString();
    onNavigatePath?.(`${pathname}${queryText ? `?${queryText}` : ""}`);
  };

  return (
    <DynamicScopedPageRoute
      pageKey={pageKey}
      scope={{
        routeKey,
        initialSearchQuery: submittedQuery,
        initialActiveTab: activeTab,
      }}
      render={() => (
        <ExploreSearchProvider
          value={{
            searchValue,
            submittedQuery,
            activeTab,
            onSearchValueChange: setSearchValue,
            onSubmitSearch: handleSubmitSearch,
            onTabChange: handleTabChange,
            onBack: handleBack,
          }}
        >
          <SearchResultsView />
        </ExploreSearchProvider>
      )}
    />
  );
}

/**
 * Renders search results without depending on the Next route host.
 *
 * @param {Object} [props={}] - Standalone route props.
 * @returns {import("react").ReactElement} Search route view.
 */
export function SearchPageRouteStandalone({
  scope = "explore",
  pathname = buildSearchResultsPath(),
  search = "",
  onNavigatePath,
} = {}) {
  return (
    <SearchPageRouteView
      scope={scope}
      pathname={pathname}
      search={search}
      onNavigatePath={onNavigatePath}
    />
  );
}

/**
 * Default search route entry used by Next pages.
 *
 * @param {Object} props - Route props.
 * @param {"explore"|"forums"} [props.scope="explore"] - Search surface to render.
 * @returns {import("react").ReactElement} Search route.
 */
export default function SearchPageRoute({ scope = "explore" }) {
  return <SearchPageRouteStandalone scope={scope} />;
}
