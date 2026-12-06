import { createContext, useContext, useEffect, useMemo, useState } from "react";

import { listFeaturedSources } from "../repositories";

const FeaturedSourcesContext = createContext(null);
let featuredSourcesRequest;

function loadFeaturedSourcesOnce() {
  if (!featuredSourcesRequest) {
    featuredSourcesRequest = listFeaturedSources();
  }
  return featuredSourcesRequest;
}

/**
 * Exported frontend helper for FeaturedSourcesProvider.
 * @returns {*} Module-specific result.
 */
export function FeaturedSourcesProvider({ children }) {
  const [state, setState] = useState({ featuredSources: [], error: false });

  useEffect(() => {
    let isActive = true;

    loadFeaturedSourcesOnce()
      .then((featuredSources) => {
        if (isActive) {
          setState({ featuredSources, error: false });
        }
      })
      .catch((error) => {
        if (!isActive) return;
        // eslint-disable-next-line no-console
        console.error("Featured sources failed to load", error);
        setState({ featuredSources: [], error: true });
      });

    return () => {
      isActive = false;
    };
  }, []);

  const value = useMemo(() => state, [state]);

  return (
    <FeaturedSourcesContext.Provider value={value}>
      {children}
    </FeaturedSourcesContext.Provider>
  );
}

/**
 * Exported React hook that provides the current module state or behavior.
 * @returns {Object} Hook state, derived values, and actions where applicable.
 */
export function useSharedFeaturedSources() {
  return useContext(FeaturedSourcesContext);
}
