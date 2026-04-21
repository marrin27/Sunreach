export async function resolveServerRouteProps({ params, searchParams }) {
  const [resolvedParams, resolvedSearchParams] = await Promise.all([params, searchParams]);

  return {
    params: resolvedParams ?? {},
    searchParams: resolvedSearchParams ?? {},
  };
}
