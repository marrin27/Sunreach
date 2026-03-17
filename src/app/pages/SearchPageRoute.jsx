import { useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import SearchResultsView from "../../interfaces/Explore/SearchResults";
import { ExploreSearchProvider } from "../../shared/contexts/ExploreSearchContext";
import { ViewStateScopeProvider } from "../../shared/contexts/ViewStateScopeContext";
import usePageMemory from "../state/usePageMemory";
import { buildViewStateScopeValue } from "../../shared/contexts/viewStateScope.helpers";
import { buildSearchResultsPath, decodeSearchRouteSegment } from "../router/routeHelpers";

const SEARCH_ROUTE_DEBUG_PREFIX = "[viewport-debug][search-route]";

function logSearchRouteDebug(step, payload) {
  if (process.env.NODE_ENV === "production") return;
  console.log(`${SEARCH_ROUTE_DEBUG_PREFIX} ${step}`, payload);
}

function normalizeSearchRouteValue(routeSegment = "", searchParams = "") {
  const params = new URLSearchParams(searchParams);
  const queryParamValue = params.get("q");
  if (queryParamValue && queryParamValue.trim()) {
    return queryParamValue.trim();
  }

  return decodeSearchRouteSegment(routeSegment);
}

const SEARCH_ROUTE_DEBUG_PREFIX = "[viewport-debug][search-route]";

function logSearchRouteDebug(step, payload) {
  if (process.env.NODE_ENV === "production") return;
  console.log(`${SEARCH_ROUTE_DEBUG_PREFIX} ${step}`, payload);
}

function normalizeSearchRouteValue(value = "") {
  const rawValue = String(value ?? "");
  const decodedValue = (() => {
    try {
      return decodeURIComponent(rawValue);
    } catch {
      return rawValue;
    }
  })();

  return decodedValue.replace(/-/g, " ").trim();
}

export default function SearchPageRoute() {
  const navigate = useNavigate();
  const location = useLocation();
  const { searchId } = useParams();
  const decodedSearchId = normalizeSearchRouteValue(searchId, location.search ?? "");
  const normalizedSearchId = decodedSearchId || "resultados";
  const pageKey = `search:${normalizedSearchId}`;
  const { memory, remember } = usePageMemory(pageKey, {});

  const [searchValue, setSearchValue] = useState(memory.initialSearchQuery ?? decodedSearchId);
  const [submittedQuery, setSubmittedQuery] = useState(memory.initialSearchQuery ?? decodedSearchId);

  const routeKey = useMemo(
    () => `${pageKey}:${location.search ?? ""}`,
    [location.search, pageKey]
  );

  const handleSubmitSearch = () => {
    const normalizedQuery = String(searchValue ?? "").trim();
    if (!normalizedQuery) {
      navigate("/explore");
      return;
    }

    setSubmittedQuery(normalizedQuery);
    const existingParams = new URLSearchParams(location.search ?? "");
    existingParams.delete("q");
    const targetPath = buildSearchResultsPath(normalizedQuery, {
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
      restoreSnapshot,
      queryParams: location.search ?? "",
      routeState: location.state ?? null,
    });

    navigate("/explore", {
      state: {
        restoreSnapshot,
      },
    });
  };

  logSearchRouteDebug("render", {
    searchId: normalizedSearchId,
    queryParams: location.search ?? "",
    routeState: location.state ?? null,
    memory,
  });

  return (
    <ExploreSearchProvider
      value={{
        searchValue,
        submittedQuery,
        onSearchValueChange: setSearchValue,
        onSubmitSearch: handleSubmitSearch,
        onBack: handleBack,
      }}
    >
      <ViewStateScopeProvider
        value={buildViewStateScopeValue({
          routeKey,
          memory,
          initialSearchQuery: submittedQuery,
          onRememberState: remember,
        })}
      >
        <SearchResultsView />
      </ViewStateScopeProvider>
    </ExploreSearchProvider>
  );
}
