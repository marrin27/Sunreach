/**
 * @file Ruta de aplicación para SearchPage.
 */
import { useEffect, useMemo, useState } from "react";
import SearchResultsView from "../../interfaces/Explore/SearchResults";
import { ExploreSearchProvider } from "../../shared/contexts/ExploreSearchContext";
import DynamicScopedPageRoute from "../state/createDynamicScopedPageRoute";
import usePageMemory from "../state/usePageMemory";
import { buildForumsSearchPath, buildSearchResultsPath } from "../routes/viewRouteHelpers";
import { parseRouteTextToken } from "../../shared/navigation/routeText";
import useLegacyRouteHandoff from "../routes/useLegacyRouteHandoff";

function logSearchRouteDebug() {}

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
  pathname = "/explore/search",
  search = "",
  onNavigatePath,
} = {}) {
  const decodedSearchId = normalizeSearchRouteValue(search);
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
  pathname = "/explore/search",
  search = "",
  onNavigatePath,
} = {}) {
  const decodedSearchId = normalizeSearchRouteValue(search);
  const normalizedSearchId = decodedSearchId || "resultados";
  const activeTab = normalizeSearchTab(search);
  const activeTab = normalizeSearchTab(search);
  const isForumsScope = scope === "forums";
  const buildSearchPath = isForumsScope ? buildForumsSearchPath : buildSearchResultsPath;
  const pageKey = `${scope}:search:${normalizedSearchId}`;
  const { memory } = usePageMemory(pageKey, {});
  const [searchValue, setSearchValue] = useState(memory.initialSearchQuery ?? decodedSearchId);
  const submittedQuery = decodedSearchId;

  useEffect(() => {
    setSearchValue(decodedSearchId);
  }, [decodedSearchId]);
  const submittedQuery = decodedSearchId;

  useEffect(() => {
    setSearchValue(decodedSearchId);
  }, [decodedSearchId]);

  const routeKey = useMemo(
    () => `${pageKey}:${search ?? ""}`,
    [search, pageKey]
    () => `${pageKey}:${search ?? ""}`,
    [search, pageKey]
  );

  const handleSubmitSearch = () => {
    const normalizedQuery = String(searchValue ?? "").trim();
    if (!normalizedQuery) {
      onNavigatePath?.(isForumsScope ? "/forums" : "/explore");
      onNavigatePath?.(isForumsScope ? "/forums" : "/explore");
      return;
    }

    const existingParams = new URLSearchParams(search ?? "");
    const existingParams = new URLSearchParams(search ?? "");
    existingParams.delete("q");
    existingParams.set("tab", activeTab);
    existingParams.set("tab", activeTab);
    const targetPath = buildSearchPath(normalizedQuery, {
      queryParams: Object.fromEntries(existingParams.entries()),
    });
    logSearchRouteDebug("submit-search", {
      normalizedQuery,
      targetPath,
      queryParams: existingParams.toString(),
    });
    onNavigatePath?.(targetPath);
    onNavigatePath?.(targetPath);
  };

  const handleBack = () => {
    logSearchRouteDebug("close-search", {
      searchId: normalizedSearchId,
      scope,
      queryParams: search ?? "",
      queryParams: search ?? "",
    });

    onNavigatePath?.(isForumsScope ? "/forums" : "/explore");
  };

  const handleTabChange = (nextTab) => {
    const normalizedTab = String(nextTab ?? "").trim().toLowerCase();
    if (!normalizedTab || normalizedTab === activeTab) return;

    const existingParams = new URLSearchParams(search ?? "");
    existingParams.set("tab", normalizedTab);
    const queryText = existingParams.toString();
    onNavigatePath?.(`${pathname}${queryText ? `?${queryText}` : ""}`);
    onNavigatePath?.(isForumsScope ? "/forums" : "/explore");
  };

  const handleTabChange = (nextTab) => {
    const normalizedTab = String(nextTab ?? "").trim().toLowerCase();
    if (!normalizedTab || normalizedTab === activeTab) return;

    const existingParams = new URLSearchParams(search ?? "");
    existingParams.set("tab", normalizedTab);
    const queryText = existingParams.toString();
    onNavigatePath?.(`${pathname}${queryText ? `?${queryText}` : ""}`);
  };

  logSearchRouteDebug("render", {
    searchId: normalizedSearchId,
    scope,
    queryParams: search ?? "",
    queryParams: search ?? "",
    memory,
  });

  return (
    <DynamicScopedPageRoute
      pageKey={pageKey}
      scope={{
        routeKey,
        initialSearchQuery: submittedQuery,
        initialActiveTab: activeTab,
        initialActiveTab: activeTab,
      }}
      render={() => (
        <ExploreSearchProvider
          value={{
            searchValue,
            submittedQuery,
            activeTab,
            activeTab,
            onSearchValueChange: setSearchValue,
            onSubmitSearch: handleSubmitSearch,
            onTabChange: handleTabChange,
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
  pathname = "/explore/search",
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
