import { useEffect, useState } from "react";
import { useSharedFeaturedSources } from "../contexts/FeaturedSourcesContext";
import { listFeaturedSources } from "../repositories";

/**
 * Exported React hook that provides the current module state or behavior.
 * @returns {Object} Hook state, derived values, and actions where applicable.
 */
export default function useFeaturedSources() {
  const shared = useSharedFeaturedSources();
  const [localState, setLocalState] = useState({ featuredSources: [], error: false });

  useEffect(() => {
    if (shared) return undefined;

    let isActive = true;

    listFeaturedSources()
      .then((featuredSources) => {
        if (isActive) {
          setLocalState({ featuredSources, error: false });
        }
      })
      .catch((error) => {
        if (!isActive) return;
        // eslint-disable-next-line no-console
        console.error("Featured sources failed to load", error);
        setLocalState({ featuredSources: [], error: true });
      });

    return () => {
      isActive = false;
    };
  }, [shared]);

  return shared ?? localState;
}
