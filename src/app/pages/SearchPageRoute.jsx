/**
 * @file Ruta de aplicación para SearchPage.
 */
import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import SearchResultsView from "../../interfaces/Explore/SearchResults";
import { ExploreSearchProvider } from "../../shared/contexts/ExploreSearchContext";
import DynamicScopedPageRoute from "../state/createDynamicScopedPageRoute";
import usePageMemory from "../state/usePageMemory";
import { buildForumsSearchPath, buildSearchResultsPath } from "../routes/viewRouteHelpers";
import { parseRouteTextToken } from "../../shared/navigation/routeText";

function logSearchRouteDebug() {}

function normalizeSearchRouteValue(searchParams = "") {
  const params = new URLSearchParams(searchParams);
  const queryParamValue = params.get("q");
  if (queryParamValue && queryParamValue.trim()) {
    return parseRouteTextToken(queryParamValue);
  }

  return "";
}

export default function SearchPageRoute({ scope = "explore" }) {
  const navigate = useNavigate();
  const location = useLocation();
  const decodedSearchId = normalizeSearchRouteValue(location.search ?? "");
  const normalizedSearchId = decodedSearchId || "resultados";
  const isForumsScope = scope === "forums";
  const buildSearchPath = isForumsScope ? buildForumsSearchPath : buildSearchResultsPath;
  const pageKey = `${scope}:search:${normalizedSearchId}`;
  const { memory } = usePageMemory(pageKey, {});

  const [searchValue, setSearchValue] = useState(memory.initialSearchQuery ?? decodedSearchId);
  const [submittedQuery, setSubmittedQuery] = useState(memory.initialSearchQuery ?? decodedSearchId);

  const routeKey = useMemo(
    () => `${pageKey}:${location.search ?? ""}`,
    [location.search, pageKey]
  );

  const handleSubmitSearch = () => {
    const normalizedQuery = String(searchValue ?? "").trim();
    if (!normalizedQuery) {
      navigate(isForumsScope ? "/forums" : "/explore");
      return;
    }

    setSubmittedQuery(normalizedQuery);
    const existingParams = new URLSearchParams(location.search ?? "");
    existingParams.delete("q");
    const targetPath = buildSearchPath(normalizedQuery, {
      queryParams: Object.fromEntries(existingParams.entries()),
    });
    logSearchRouteDebug("submit-search", {
      normalizedQuery,
      targetPath,
      queryParams: existingParams.toString(),
    });
    navigate(targetPath);
  };

  const handleBack = () => {
    const restoreSnapshot = location.state?.exploreSnapshot ?? null;
    logSearchRouteDebug("close-search", {
      searchId: normalizedSearchId,
      scope,
      restoreSnapshot,
      queryParams: location.search ?? "",
      routeState: location.state ?? null,
    });

    navigate(isForumsScope ? "/forums" : "/explore", {
      state: {
        restoreSnapshot,
      },
    });
  };

  logSearchRouteDebug("render", {
    searchId: normalizedSearchId,
    scope,
    queryParams: location.search ?? "",
    routeState: location.state ?? null,
    memory,
  });

  return (
    <DynamicScopedPageRoute
      pageKey={pageKey}
      scope={{
        routeKey,
        initialSearchQuery: submittedQuery,
      }}
      render={() => (
        <ExploreSearchProvider
          value={{
            searchValue,
            submittedQuery,
            onSearchValueChange: setSearchValue,
            onSubmitSearch: handleSubmitSearch,
            onBack: handleBack,
          }}
        >
          <SearchResultsView />
        </ExploreSearchProvider>
      )}
    />
  );
}
