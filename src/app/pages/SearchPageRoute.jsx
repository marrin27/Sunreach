import { useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import SearchResultsView from "../../interfaces/Explore/SearchResults";
import { ExploreSearchProvider } from "../../shared/contexts/ExploreSearchContext";
import { ViewStateScopeProvider } from "../../shared/contexts/ViewStateScopeContext";
import usePageMemory from "../state/usePageMemory";
import { buildViewStateScopeValue } from "../../shared/contexts/viewStateScope.helpers";
import { buildSearchResultsPath } from "../router/routeHelpers";

export default function SearchPageRoute() {
  const navigate = useNavigate();
  const location = useLocation();
  const { searchId } = useParams();
  const decodedSearchId = decodeURIComponent(searchId ?? "").trim();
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
    navigate(`${buildSearchResultsPath(normalizedQuery)}${location.search ?? ""}`);
  };

  const handleBack = () => {
    navigate("/explore");
  };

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
