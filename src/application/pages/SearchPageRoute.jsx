/**
 * @file Ruta de aplicación para SearchPage.
 */
import { useEffect, useMemo, useState } from "react";
import SearchResultsView from "@/interfaces/Explore/SearchResults";
import { ExploreSearchProvider } from "@/contexts/ExploreSearchContext";
import DynamicScopedPageRoute from "@/application/state/createDynamicScopedPageRoute";
import usePageMemory from "@/application/state/usePageMemory";
import { EXPLORE_PATH, FORUMS_PATH } from "@/application/routing/routePaths";
import {
  buildForumsSearchPath,
  buildSearchResultsPath,
} from "@/application/routing/viewRouteHelpers";
import { parseRouteTextToken } from "@/application/routing/routeText";

function normalizeSearchRouteValue(searchParams = "") {
  const params = new URLSearchParams(searchParams);
  const queryParamValue = params.get("q");
  if (queryParamValue && queryParamValue.trim()) {
    return parseRouteTextToken(queryParamValue);
  }

  return "";
}

function normalizeSearchTab(searchParams = "") {
  const params = new URLSearchParams(searchParams);
  const tab = String(params.get("tab") ?? "").trim().toLowerCase();

  if (tab === "top" || tab === "recent" || tab === "people") {
    return tab;
  }

  return "top";
}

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

export default function SearchPageRoute({ scope = "explore" }) {
  return <SearchPageRouteStandalone scope={scope} />;
}
