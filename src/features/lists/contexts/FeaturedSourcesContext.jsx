import { createContext, useContext, useEffect, useMemo, useState } from "react";

import { listFeaturedSources } from "../repositories/lists.repository";

const FeaturedSourcesContext = createContext(null);
let featuredSourcesRequest;

function loadFeaturedSourcesOnce() {
  if (!featuredSourcesRequest) {
    featuredSourcesRequest = listFeaturedSources();
  }
  return featuredSourcesRequest;
}

/**
 * Loads the featured sources once per app load and shares them with every aside.
 *
 * Every interface that shows featured sources reads the same selection, so a
 * remount of a page never requests or reshuffles them again.
 *
 * @param {object} props
 * @param {import("react").ReactNode} props.children Provider subtree.
 * @returns {import("react").ReactElement} Featured sources provider.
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

  return <FeaturedSourcesContext.Provider value={value}>{children}</FeaturedSourcesContext.Provider>;
}

/**
 * Reads the shared featured sources, or `null` outside the provider.
 *
 * @returns {{featuredSources: Array<Object>, error: boolean}|null} Shared state.
 */
export function useSharedFeaturedSources() {
  return useContext(FeaturedSourcesContext);
}
