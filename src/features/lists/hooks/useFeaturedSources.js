import { useEffect, useState } from "react";
import { useSharedFeaturedSources } from "../contexts/FeaturedSourcesContext";
import { listFeaturedSources } from "../repositories/lists.repository";

/**
 * Reads featured source profiles for asides.
 *
 * Inside `FeaturedSourcesProvider` it returns the shared selection. Outside it,
 * it falls back to loading its own copy so isolated usages keep working.
 *
 * @returns {{featuredSources: Array<Object>, error: boolean}} Source profiles
 * and whether loading failed.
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
