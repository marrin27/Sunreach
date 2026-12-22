import { useEffect, useState } from "react";

import { listExploreParaTiTopTrends } from "../repositories/explore.repository";

/**
 * Loads the compact top trends shown in the asides.
 *
 * Starts empty and fills in once the repository resolves, so no fixture data
 * is rendered while the real request is in flight. Failures keep the list
 * empty instead of breaking the surrounding page.
 *
 * @param {number} [limit=3] - Maximum number of trends to load.
 * @returns {Array<Object>} Trend records with `id`, `topic` and `meta`.
 */
export default function useTopExploreTrends(limit = 3) {
  const [trends, setTrends] = useState([]);

  useEffect(() => {
    let isActive = true;

    async function loadTrends() {
      try {
        const nextTrends = await listExploreParaTiTopTrends(limit);

        if (isActive) {
          setTrends(Array.isArray(nextTrends) ? nextTrends : []);
        }
      } catch {
        if (isActive) {
          setTrends([]);
        }
      }
    }

    loadTrends();

    return () => {
      isActive = false;
    };
  }, [limit]);

  return trends;
}