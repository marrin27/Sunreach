import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  EMPTY_EXPLORE_TIMELINES,
  listExploreTimelines,
} from "@/features/explore/repositories/explore.repository";

const defaultExploreData = {
  exploreTimelines: EMPTY_EXPLORE_TIMELINES,
  isLoading: false,
  refresh: async () => {},
};

const ExploreDataCtx = createContext(defaultExploreData);

/**
 * Provides shared timeline data to Explore sub-trees so it is not fetched
 * independently by ExplorePage and TrendDetailPage.
 *
 * @param {object} props
 * @param {import("react").ReactNode} props.children
 * @returns {import("react").ReactElement} Provider.
 */
export function ExploreDataProvider({ children }) {
  const [exploreTimelines, setExploreTimelines] = useState(
    EMPTY_EXPLORE_TIMELINES
  );
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isActive = true;

    async function loadExploreData() {
      try {
        const nextTimelines = await listExploreTimelines();

        if (isActive) {
          setExploreTimelines(nextTimelines);
        }
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error("Explore timelines failed to load", error);
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    loadExploreData();

    return () => {
      isActive = false;
    };
  }, []);

  const contextValue = useMemo(
    () => ({
      exploreTimelines,
      isLoading,
    }),
    [exploreTimelines, isLoading]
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