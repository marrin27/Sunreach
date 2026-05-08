/**
 * Resolves async Next route params and search params into plain objects.
 *
 * Next app-router pages may receive params as promises. This helper gives route
 * shells a single normalized shape before they render client hosts.
 *
 * @param {Object} config - Route prop promises or values.
 * @param {Promise<Object>|Object} config.params - Next route params.
 * @param {Promise<Object>|Object} config.searchParams - Next search params.
 * @returns {Promise<Object>} Resolved `params` and `searchParams` objects.
 */
export async function resolveServerRouteProps({ params, searchParams }) {
  const [resolvedParams, resolvedSearchParams] = await Promise.all([params, searchParams]);

  return {
    params: resolvedParams ?? {},
    searchParams: resolvedSearchParams ?? {},
  };
}
