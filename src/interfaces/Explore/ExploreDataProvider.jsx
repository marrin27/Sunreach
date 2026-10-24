import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  communityVoices as INITIAL_COMMUNITY_VOICES,
  exploreTimelines as INITIAL_EXPLORE_TIMELINES,
  listCommunityVoices,
  listExploreTimelines,
} from "@/features/explore/repositories/explore.repository";

const defaultExploreData = {
  exploreTimelines: INITIAL_EXPLORE_TIMELINES,
  communityVoices: INITIAL_COMMUNITY_VOICES,
  isLoading: false,
  refresh: async () => {},
};

const ExploreDataCtx = createContext(defaultExploreData);

/**
 * Provides shared Explore data (timelines + community voices) to all
 * Explore sub-trees so the same dataset is not fetched independently by
 * ExplorePage, TrendDetailPage, and SearchResultsPage.
 *
 * @param {object} props
 * @param {import("react").ReactNode} props.children
 * @returns {import("react").ReactElement} Provider.
 */
export function ExploreDataProvider({ children }) {
  const [exploreTimelines, setExploreTimelines] = useState(
    INITIAL_EXPLORE_TIMELINES
  );
  const [communityVoices, setCommunityVoices] = useState(
    INITIAL_COMMUNITY_VOICES
  );
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    let isActive = true;

    async function loadExploreData() {
      const [nextTimelines, nextVoices] = await Promise.all([
        listExploreTimelines(),
        listCommunityVoices(),
      ]);

      if (!isActive) {
        return;
      }

      setExploreTimelines(nextTimelines);
      setCommunityVoices(nextVoices);
      setIsLoading(false);
    }

    loadExploreData();

    return () => {
      isActive = false;
    };
  }, []);

  useEffect(() => {
    let isActive = true;

    async function loadExploreData() {
      const [nextTimelines, nextVoices] = await Promise.all([
        listExploreTimelines(),
        listCommunityVoices(),
      ]);

      if (!isActive) {
        return;
      }

      setExploreTimelines(nextTimelines);
      setCommunityVoices(nextVoices);
      setIsLoading(false);
    }

    loadExploreData();

    return () => {
      isActive = false;
    };
  }, []);

  const contextValue = useMemo(
    () => ({
      exploreTimelines,
      communityVoices,
      isLoading,
      refresh,
    }),
    [communityVoices, exploreTimelines, isLoading, refresh]
  );

  return (
    <ExploreDataCtx.Provider value={contextValue}>
      {children}
    </ExploreDataCtx.Provider>
  );
}

/**
 * Reads shared Explore data from the nearest provider.
 *
 * @returns {object} Explore data context value.
 */
export function useExploreData() {
  const context = useContext(ExploreDataCtx);
  if (!context) {
    throw new Error("useExploreData must be used within ExploreDataProvider");
  }
  return context;
}