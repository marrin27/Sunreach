import { useCallback, useState } from "react";

const DEFAULT_INTENT = "aclarar";

/**
 * Manages contribution intent state (aclarar/refutar).
 *
 * Extracted from the detail composer so any contribution UI surface can
 * reuse the same intent lifecycle without duplicating state logic.
 *
 * @param {string} [initialIntent="aclarar"] - Initial intent id.
 * @returns {Object} Contribution intent state and controls.
 */
export function useContributionIntent(initialIntent = DEFAULT_INTENT) {
  const [contributionIntent, setContributionIntent] = useState(initialIntent);

  const resetIntent = useCallback(() => {
    setContributionIntent(DEFAULT_INTENT);
  }, []);

  return {
    contributionIntent,
    setContributionIntent,
    resetIntent,
  };
}

export default useContributionIntent;
