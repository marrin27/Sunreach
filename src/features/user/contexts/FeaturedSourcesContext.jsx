import { createContext, useContext, useEffect, useMemo, useState } from "react";

import { useAuthenticatedUser } from "@/application/auth/useAuthenticatedUser";
import { registerSessionReset } from "@/application/auth/sessionScope";
import { listFeaturedSources } from "../repositories";

const FeaturedSourcesContext = createContext(null);
let featuredSourcesRequest;

// Suggestions can depend on the signed-in user, so a new session refetches them.
registerSessionReset(() => {
  featuredSourcesRequest = undefined;
});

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
  const currentUser = useAuthenticatedUser();
  const currentUserId = String(currentUser?.id ?? currentUser?._id ?? "");
  const [state, setState] = useState({ featuredSources: [], error: false });

  useEffect(() => {
    let isActive = true;

    setState({ featuredSources: [], error: false });
    if (!currentUserId) {
      return undefined;
    }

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
  }, [currentUserId]);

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
